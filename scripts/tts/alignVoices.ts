/**
 * alignVoices.ts — times the words of every recorded sentence and stores the
 * result next to its MP3 (Shadow-along, docs/plans/shadow-along.md §2–§4).
 *
 *   npm run voices:timings -- --dry-run
 *   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... \
 *     npm run voices:timings -- [--limit N] [--sources lab-sentences,...] [--realign]
 *
 * It costs **no Azure characters**: it downloads the MP3s already in the
 * `tts-audio` bucket, force-aligns each against its known text with a French
 * wav2vec2 model (`scripts/tts/align/align_words.py`, Apache-2.0 model and
 * code — no CC-BY-NC weights, the app sells Premium), and uploads
 * `<hash>.json` (`src/services/tts/wordTimings.ts`) at the MP3's path with `.json`.
 * Alignment, not recognition: the words are known, only their times are found.
 *
 * - Paths come from `voiceKey.ts` and `wordTimings.ts`, the modules the app
 *   uses, so a sidecar is found by exactly the text that is spoken.
 * - Re-running is safe: a line that already has timings is skipped, so a
 *   stopped run resumes where it stopped. `--realign` re-times the lines whose
 *   file was made by an older aligner (`ALIGNER_VERSION`).
 * - A line the aligner is unsure of (low confidence, or it cannot read the
 *   text) gets NO file: the app then shows it without a moving highlight,
 *   which is honest, rather than a guessed highlight. Those are listed as
 *   `rejected` and do not fail the run; a download/upload failure does.
 * - Single-word lines are skipped: nothing to follow.
 * - `--dry-run` prints counts and makes no network call, so it needs no secrets.
 */

import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { collectLines, lineVoice, type CatalogueLine, type LineSource } from './collectLines';
import {
  AbortRun,
  listExisting,
  requestWithRetry,
  shortBody,
  supabaseHeaders,
  type RecordDeps,
  type RecordEnv,
} from './recordVoices';
import { RECORDED_VOICES, TTS_BUCKET, VOICE_KEY_VERSION, voiceObjectPath, type RecordedVoiceId } from '../../src/services/tts/voiceKey';
import { parseWordTimings, timedWords, timingsPathFor, WORD_TIMINGS_VERSION, type WordTimings } from '../../src/services/tts/wordTimings';

/** Bump when the aligner's model, settings or post-processing change: `--realign` re-times older files. */
export const ALIGNER_VERSION = 'w2v-fr-1';
/** MP3s downloaded and aligned per aligner process (the model loads once per batch). */
export const BATCH_SIZE = 150;
const REQUEST_TIMEOUT_MS = 30_000;
/** Cache lifetime of a timings file: short, because `--realign` replaces it in place. */
const CACHE_CONTROL = 'max-age=86400';
const DEFAULT_SOURCES: LineSource[] = ['lab-sentences'];
const ALL_SOURCES: LineSource[] = [
  'exam', 'learn', 'listening', 'shadowing', 'accent', 'flashcards', 'lab-guide', 'lab-words', 'lab-sentences', 'news', 'dictee',
];

export interface AlignOptions {
  dryRun: boolean;
  limit: number | null;
  sources: LineSource[];
  voices: RecordedVoiceId[];
  realign: boolean;
}

export interface AlignJob {
  /** The MP3's object path (unique). */
  id: string;
  /** Local file the aligner reads. */
  file: string;
  /** The words to time: `timedWords(text)`. */
  words: string[];
}

export type AlignResult =
  | { id: string; dur: number; w: Array<[number, number]> }
  | { id: string; error: string };

export interface AlignDeps extends RecordDeps {
  /** Runs the aligner over a batch. Replaced in tests. */
  align: (jobs: AlignJob[]) => Promise<AlignResult[]>;
}

export interface AlignSummary {
  aligned: number;
  /** Already had timings, or the MP3 is not recorded yet. */
  skipped: number;
  /** The aligner would not vouch for these: no file written (the app falls back). */
  rejected: Array<{ text: string; reason: string }>;
  /** Download or upload failed. */
  failed: Array<{ text: string; reason: string }>;
  aborted: string | null;
}

// ── Arguments ─────────────────────────────────────────────────────────────────

export function parseArgs(argv: readonly string[]): AlignOptions {
  const options: AlignOptions = {
    dryRun: false,
    limit: null,
    sources: [...DEFAULT_SOURCES],
    voices: Object.keys(RECORDED_VOICES) as RecordedVoiceId[],
    realign: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const [flag, inline] = argv[i].split('=', 2) as [string, string | undefined];
    const value = () => {
      const v = inline ?? argv[++i];
      if (v === undefined) throw new Error(`${flag} needs a value`);
      return v;
    };
    switch (flag) {
      case '--dry-run':
        options.dryRun = true;
        break;
      case '--realign':
        options.realign = true;
        break;
      case '--limit': {
        const raw = value().trim();
        if (raw === '') break; // the workflow passes an empty limit for "no limit"
        const n = Number(raw);
        if (!Number.isInteger(n) || n < 1) throw new Error(`--limit must be a positive integer, got "${raw}"`);
        options.limit = n;
        break;
      }
      case '--sources': {
        const raw = value().trim();
        if (raw === '') break;
        const ids = raw.split(',').map((v) => v.trim()).filter(Boolean);
        const unknown = ids.filter((v) => !ALL_SOURCES.includes(v as LineSource));
        if (ids.length === 0 || unknown.length > 0) throw new Error(`--sources takes ${ALL_SOURCES.join(',')}; got "${raw}"`);
        options.sources = [...new Set(ids)] as LineSource[];
        break;
      }
      default:
        throw new Error(`Unknown argument "${argv[i]}"`);
    }
  }
  return options;
}

export function readEnv(env: NodeJS.ProcessEnv): Pick<RecordEnv, 'supabaseUrl' | 'serviceKey'> {
  const url = env.SUPABASE_URL?.trim();
  const key = (env.SUPABASE_SERVICE_KEY || env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  const missing = [!url && 'SUPABASE_URL', !key && 'SUPABASE_SERVICE_KEY'].filter(Boolean);
  if (missing.length > 0) throw new Error(`Missing env: ${missing.join(', ')}. (--dry-run needs none.)`);
  return { supabaseUrl: url!.replace(/\/+$/, ''), serviceKey: key! };
}

// ── The run ───────────────────────────────────────────────────────────────────

interface Item {
  voice: RecordedVoiceId;
  line: CatalogueLine;
  mp3Path: string;
  jsonPath: string;
}

type Env = Pick<RecordEnv, 'supabaseUrl' | 'serviceKey'>;

/** Makes sure the bucket accepts the sidecars (it may have been created for MP3s only). */
async function ensureJsonAllowed(env: Env, deps: RecordDeps): Promise<void> {
  const res = await requestWithRetry(deps, 'Supabase bucket check', () =>
    deps.fetch(`${env.supabaseUrl}/storage/v1/bucket/${TTS_BUCKET}`, { headers: supabaseHeaders(env as RecordEnv) }),
  );
  if (!res.ok) throw new AbortRun(`Supabase bucket check failed: ${res.status} ${await shortBody(res)}`);
  const bucket = (await res.json().catch(() => ({}))) as { allowed_mime_types?: string[] | null; file_size_limit?: number | null };
  const allowed = bucket.allowed_mime_types;
  if (!allowed || allowed.includes('application/json')) return;
  const updated = await requestWithRetry(deps, 'Supabase bucket update', () =>
    deps.fetch(`${env.supabaseUrl}/storage/v1/bucket/${TTS_BUCKET}`, {
      method: 'PUT',
      headers: supabaseHeaders(env as RecordEnv, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        public: true,
        allowed_mime_types: [...allowed, 'application/json'],
        file_size_limit: bucket.file_size_limit ?? 1048576,
      }),
    }),
  );
  if (!updated.ok) throw new AbortRun(`Could not allow application/json in the bucket: ${updated.status} ${await shortBody(updated)}`);
  deps.log(`Allowed application/json in bucket "${TTS_BUCKET}".`);
}

function publicUrl(env: Env, path: string): string {
  return `${env.supabaseUrl}/storage/v1/object/public/${TTS_BUCKET}/${path}`;
}

/** True when the stored file for this line was made by the current aligner. */
async function isCurrent(env: Env, deps: RecordDeps, jsonPath: string, words: number): Promise<boolean> {
  const res = await requestWithRetry(deps, 'Supabase read timings', () => deps.fetch(publicUrl(env, jsonPath), { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }));
  if (!res.ok) return false;
  const parsed = parseWordTimings(await res.json().catch(() => null), words);
  return parsed?.by === ALIGNER_VERSION;
}

async function download(env: Env, deps: RecordDeps, mp3Path: string): Promise<Uint8Array | string> {
  const res = await requestWithRetry(deps, 'Supabase download', () => deps.fetch(publicUrl(env, mp3Path), { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }));
  if (!res.ok) return `download ${res.status}`;
  return new Uint8Array(await res.arrayBuffer());
}

async function upload(env: Env, deps: RecordDeps, jsonPath: string, timings: WordTimings): Promise<string | null> {
  const res = await requestWithRetry(deps, 'Supabase upload', () =>
    deps.fetch(`${env.supabaseUrl}/storage/v1/object/${TTS_BUCKET}/${jsonPath}`, {
      method: 'POST',
      headers: supabaseHeaders(env as RecordEnv, {
        'Content-Type': 'application/json',
        'cache-control': CACHE_CONTROL,
        // Replaced in place when the aligner version is bumped (unlike the content-addressed MP3).
        'x-upsert': 'true',
      }),
      body: JSON.stringify(timings),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    }),
  );
  return res.ok ? null : `upload ${res.status} ${await shortBody(res)}`;
}

function printDryRun(items: Item[], options: AlignOptions, deps: RecordDeps): void {
  const bySource = new Map<string, number>();
  for (const item of items) bySource.set(item.line.source, (bySource.get(item.line.source) ?? 0) + 1);
  deps.log('Dry run — no network calls. Lines that would be timed (multi-word, before skipping what is already stored):');
  for (const [source, count] of bySource) deps.log(`  ${`source ${source}`.padEnd(24)} ${String(count).padStart(5)} lines`);
  deps.log(`  ${'total'.padEnd(24)} ${String(items.length).padStart(5)} lines   (0 Azure characters: the MP3s already exist)`);
  if (options.limit !== null) deps.log(`  (--limit ${options.limit}: a real run times at most ${options.limit} lines per voice)`);
}

export async function alignVoices(
  lines: readonly CatalogueLine[],
  options: AlignOptions,
  env: Env | null,
  deps: AlignDeps,
): Promise<AlignSummary> {
  const summary: AlignSummary = { aligned: 0, skipped: 0, rejected: [], failed: [], aborted: null };

  const items: Item[] = [];
  for (const voice of options.voices) {
    for (const line of lines) {
      if (lineVoice(line) !== voice) continue; // a regional voice only has the lines tagged with it
      if (!options.sources.includes(line.source) || timedWords(line.text).length < 2) continue;
      const mp3Path = await voiceObjectPath(line.text, voice);
      items.push({ voice, line, mp3Path, jsonPath: timingsPathFor(mp3Path) });
    }
  }

  if (options.dryRun) {
    printDryRun(items, options, deps);
    return summary;
  }
  if (!env) throw new Error('alignVoices: env is required unless --dry-run');

  const workDir = await mkdtemp(join(tmpdir(), 'align-voices-'));
  try {
    await ensureJsonAllowed(env, deps);

    const todo: Item[] = [];
    for (const voice of options.voices) {
      const existing = await listExisting(env as RecordEnv, deps, `${VOICE_KEY_VERSION}/${voice}`);
      for (const item of items.filter((i) => i.voice === voice)) {
        if (!existing.has(item.mp3Path)) {
          summary.skipped += 1; // not recorded yet: the next "Record voices" run makes it, the next align times it
          continue;
        }
        if (existing.has(item.jsonPath) && !(options.realign && !(await isCurrent(env, deps, item.jsonPath, timedWords(item.line.text).length)))) {
          summary.skipped += 1;
          continue;
        }
        todo.push(item);
      }
    }
    const queue = options.limit === null ? todo : todo.slice(0, options.limit);
    deps.log(`To time: ${queue.length} lines (${summary.skipped} skipped: already timed or not recorded yet).`);

    for (let start = 0; start < queue.length; start += BATCH_SIZE) {
      const batch = queue.slice(start, start + BATCH_SIZE);
      const jobs: AlignJob[] = [];
      const byId = new Map<string, Item>();
      for (const item of batch) {
        const bytes = await download(env, deps, item.mp3Path);
        if (typeof bytes === 'string') {
          summary.failed.push({ text: item.line.text, reason: bytes });
          continue;
        }
        const file = join(workDir, `${jobs.length}-${start}.mp3`);
        await writeFile(file, bytes);
        jobs.push({ id: item.mp3Path, file, words: timedWords(item.line.text) });
        byId.set(item.mp3Path, item);
      }
      if (jobs.length === 0) continue;
      const results = await deps.align(jobs);
      const answered = new Set<string>();
      for (const result of results) {
        const item = byId.get(result.id);
        if (!item) continue;
        answered.add(result.id);
        if ('error' in result) {
          // `exception: …` is the aligner breaking (missing tool, bad file), not a verdict on the audio.
          if (result.error.startsWith('exception:')) {
            summary.failed.push({ text: item.line.text, reason: result.error });
            continue;
          }
          summary.rejected.push({ text: item.line.text, reason: result.error });
          continue;
        }
        const timings = parseWordTimings(
          { v: WORD_TIMINGS_VERSION, by: ALIGNER_VERSION, n: jobs.find((j) => j.id === result.id)!.words.length, dur: result.dur, w: result.w },
          timedWords(item.line.text).length,
        );
        if (!timings) {
          summary.rejected.push({ text: item.line.text, reason: 'aligner output failed validation' });
          continue;
        }
        const failure = await upload(env, deps, item.jsonPath, timings);
        if (failure) summary.failed.push({ text: item.line.text, reason: failure });
        else summary.aligned += 1;
      }
      for (const job of jobs) {
        if (!answered.has(job.id)) summary.failed.push({ text: byId.get(job.id)!.line.text, reason: 'aligner gave no answer' });
      }
      deps.log(`[${Math.min(start + BATCH_SIZE, queue.length)}/${queue.length}] timed ${summary.aligned}, rejected ${summary.rejected.length}, failed ${summary.failed.length}`);
    }
  } catch (err) {
    if (!(err instanceof AbortRun)) throw err;
    summary.aborted = err.message;
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
  return summary;
}

// ── The Python aligner ────────────────────────────────────────────────────────

const ALIGNER_SCRIPT = resolve(fileURLToPath(new URL('./align/align_words.py', import.meta.url)));

/** Runs `align_words.py` over a batch: a JSON manifest in, one JSON line per job out. */
export function runPythonAligner(pythonBin: string): AlignDeps['align'] {
  return async (jobs) => {
    const dir = await mkdtemp(join(tmpdir(), 'align-manifest-'));
    try {
      const manifest = join(dir, 'manifest.json');
      await writeFile(manifest, JSON.stringify(jobs));
      const stdout = await new Promise<string>((resolvePromise, reject) => {
        execFile(pythonBin, [ALIGNER_SCRIPT, manifest], { maxBuffer: 64 * 1024 * 1024 }, (error, out, err) => {
          if (error) reject(new Error(`aligner failed: ${error.message}\n${String(err).slice(-2000)}`));
          else resolvePromise(out);
        });
      });
      return stdout
        .split('\n')
        .filter((l) => l.trim().startsWith('{'))
        .map((l) => JSON.parse(l) as AlignResult);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  };
}

export function formatSummary(summary: AlignSummary): string[] {
  const out = [
    `timed ${summary.aligned} / skipped ${summary.skipped} / rejected ${summary.rejected.length} / failed ${summary.failed.length} (0 Azure characters)`,
  ];
  const preview = (t: string) => (t.length > 40 ? `${t.slice(0, 40)}…` : t);
  for (const r of summary.rejected) out.push(`  REJECTED "${preview(r.text)}": ${r.reason} (no file: the app shows it without a moving highlight)`);
  for (const f of summary.failed) out.push(`  FAILED "${preview(f.text)}": ${f.reason}`);
  if (summary.aborted) out.push(`ABORTED: ${summary.aborted}`);
  return out;
}

async function main(): Promise<void> {
  const deps: AlignDeps = {
    fetch: globalThis.fetch,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    now: () => Date.now(),
    log: (m) => console.log(m),
    align: runPythonAligner(process.env.ALIGN_PYTHON || 'python3'),
  };
  let options: AlignOptions;
  let env: Env | null = null;
  try {
    options = parseArgs(process.argv.slice(2));
    if (!options.dryRun) env = readEnv(process.env);
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
  const summary = await alignVoices(collectLines(), options, env, deps);
  if (options.dryRun) return;
  for (const line of formatSummary(summary)) console.log(line);
  if (summary.failed.length > 0 || summary.aborted) process.exit(1);
  // Everything rejected means the aligner is not working at all, not that every line is bad.
  if (summary.aligned === 0 && summary.rejected.length >= 20) {
    console.error('Nothing was timed and every attempted line was rejected: the aligner is broken, not the audio.');
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
