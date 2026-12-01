import { describe, expect, it, vi } from 'vitest';
import { ALIGNER_VERSION, alignVoices, formatSummary, parseArgs, type AlignDeps, type AlignJob, type AlignOptions, type AlignResult } from '../alignVoices';
import type { CatalogueLine } from '../collectLines';
import { timingsPathFor, type WordTimings } from '../../../src/services/tts/wordTimings';
import { voiceObjectPath } from '../../../src/services/tts/voiceKey';

const ENV = { supabaseUrl: 'https://proj.supabase.co', serviceKey: 'service-secret' };
const OPTIONS: AlignOptions = { dryRun: false, limit: null, sources: ['lab-sentences'], voices: ['henri'], realign: false };
const MP3 = new Uint8Array(2048).fill(1);

const A: CatalogueLine = { text: 'Je suis ici.', source: 'lab-sentences' };
const B: CatalogueLine = { text: 'Il fait beau aujourd’hui.', source: 'lab-sentences' };
const C: CatalogueLine = { text: 'Nous partons demain matin.', source: 'lab-sentences' };
const SINGLE: CatalogueLine = { text: 'Bonjour', source: 'lab-sentences' };
const OTHER: CatalogueLine = { text: 'Tu aimes le sport ?', source: 'exam' };

interface Call { method: string; url: string; headers: Record<string, string>; body: unknown }

function fakeNetwork(opts: { existing?: string[]; storedTimings?: Record<string, unknown>; mimes?: string[] | null; downloadFails?: string[] } = {}) {
  const calls: Call[] = [];
  const fetchFn = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    const call: Call = { method: init?.method ?? 'GET', url: String(input), headers: (init?.headers ?? {}) as Record<string, string>, body: init?.body };
    calls.push(call);
    const { url, method } = call;
    if (url.endsWith('/storage/v1/bucket/tts-audio') && method === 'GET') {
      return new Response(JSON.stringify({ id: 'tts-audio', public: true, allowed_mime_types: opts.mimes === undefined ? ['audio/mpeg'] : opts.mimes }), { status: 200 });
    }
    if (url.endsWith('/storage/v1/bucket/tts-audio') && method === 'PUT') return new Response('{}', { status: 200 });
    if (url.includes('/storage/v1/object/list/tts-audio')) {
      const { prefix } = JSON.parse(String(call.body)) as { prefix: string };
      const names = (opts.existing ?? []).filter((p) => p.startsWith(`${prefix}/`)).map((p) => ({ name: p.slice(prefix.length + 1) }));
      return new Response(JSON.stringify(names), { status: 200 });
    }
    if (url.includes('/storage/v1/object/public/tts-audio/') && method === 'GET') {
      const path = url.split('/public/tts-audio/')[1];
      if (path.endsWith('.json')) {
        const stored = opts.storedTimings?.[path];
        return stored ? new Response(JSON.stringify(stored), { status: 200 }) : new Response('{}', { status: 404 });
      }
      return opts.downloadFails?.includes(path) ? new Response('nope', { status: 500 }) : new Response(MP3, { status: 200 });
    }
    if (url.includes('/storage/v1/object/tts-audio/') && method === 'POST') return new Response('{}', { status: 200 });
    return new Response('unexpected', { status: 500 });
  });
  const uploads = () => calls.filter((c) => c.method === 'POST' && c.url.includes('/storage/v1/object/tts-audio/'));
  return { calls, fetchFn, uploads };
}

function deps(fetchFn: typeof fetch, align: AlignDeps['align']): AlignDeps {
  return { fetch: fetchFn, sleep: async () => {}, now: () => 0, log: () => {}, align };
}

/** An aligner that times every word 300 ms apart. */
const evenAligner = (jobs: AlignJob[]): Promise<AlignResult[]> =>
  Promise.resolve(jobs.map((j) => ({ id: j.id, dur: j.words.length * 300 + 200, w: j.words.map((_, i) => [100 + i * 300, 100 + i * 300 + 250] as [number, number]) })));

const paths = async (...lines: CatalogueLine[]) => Promise.all(lines.map((l) => voiceObjectPath(l.text, 'henri')));

describe('parseArgs', () => {
  it('defaults to Lab sentences, all voices, no limit', () => {
    expect(parseArgs([])).toMatchObject({ dryRun: false, limit: null, sources: ['lab-sentences'], realign: false });
  });
  it('reads flags, and treats an empty limit as none (the workflow passes one)', () => {
    expect(parseArgs(['--dry-run', '--realign', '--limit', '5', '--sources', 'lab-sentences,exam'])).toMatchObject({
      dryRun: true, realign: true, limit: 5, sources: ['lab-sentences', 'exam'],
    });
    expect(parseArgs(['--limit', '']).limit).toBeNull();
  });
  it('rejects nonsense', () => {
    expect(() => parseArgs(['--limit', '0'])).toThrow();
    expect(() => parseArgs(['--sources', 'nope'])).toThrow();
    expect(() => parseArgs(['--bogus'])).toThrow();
  });
});

describe('alignVoices', () => {
  it('a dry run makes no network call and counts multi-word lines of the chosen sources only', async () => {
    const net = fakeNetwork();
    const log: string[] = [];
    await alignVoices([A, B, SINGLE, OTHER], { ...OPTIONS, dryRun: true }, null, { ...deps(net.fetchFn as unknown as typeof fetch, evenAligner), log: (m) => log.push(m) });
    expect(net.fetchFn).not.toHaveBeenCalled();
    expect(log.join('\n')).toMatch(/lab-sentences\s+2 lines/);
    expect(log.join('\n')).toMatch(/0 Azure characters/);
  });

  it('times a recorded line: downloads its MP3, uploads a valid sidecar beside it, calls no Azure', async () => {
    const [pa] = await paths(A);
    const net = fakeNetwork({ existing: [pa] });
    const summary = await alignVoices([A], OPTIONS, ENV, deps(net.fetchFn as unknown as typeof fetch, evenAligner));
    expect(summary).toMatchObject({ aligned: 1, failed: [], rejected: [], aborted: null });
    const [up] = net.uploads();
    expect(up.url).toBe(`${ENV.supabaseUrl}/storage/v1/object/tts-audio/${timingsPathFor(pa)}`);
    expect(up.headers).toMatchObject({ 'Content-Type': 'application/json', 'x-upsert': 'true' });
    const body = JSON.parse(String(up.body)) as WordTimings;
    expect(body).toMatchObject({ v: 1, by: ALIGNER_VERSION, n: 3 });
    expect(body.w).toHaveLength(3);
    expect(net.calls.some((c) => c.url.includes('tts.speech.microsoft.com'))).toBe(false);
  });

  it('skips a line that is already timed, one not recorded yet, a single word, and other sources', async () => {
    const [pa, pb] = await paths(A, B);
    const net = fakeNetwork({ existing: [pa, timingsPathFor(pa), pb] }); // A timed; B recorded; C not recorded
    const summary = await alignVoices([A, B, C, SINGLE, OTHER], OPTIONS, ENV, deps(net.fetchFn as unknown as typeof fetch, evenAligner));
    expect(summary.aligned).toBe(1);
    expect(net.uploads()).toHaveLength(1);
    expect(net.uploads()[0].url).toContain(timingsPathFor(pb));
    expect(summary.skipped).toBe(2); // A (timed) + C (not recorded)
  });

  it('allows application/json in a bucket made for MP3s only, and leaves one that allows it alone', async () => {
    const net = fakeNetwork({ mimes: ['audio/mpeg'] });
    await alignVoices([A], OPTIONS, ENV, deps(net.fetchFn as unknown as typeof fetch, evenAligner));
    const put = net.calls.find((c) => c.method === 'PUT');
    expect(JSON.parse(String(put?.body))).toMatchObject({ public: true, allowed_mime_types: ['audio/mpeg', 'application/json'] });
    const ok = fakeNetwork({ mimes: ['audio/mpeg', 'application/json'] });
    await alignVoices([A], OPTIONS, ENV, deps(ok.fetchFn as unknown as typeof fetch, evenAligner));
    expect(ok.calls.some((c) => c.method === 'PUT')).toBe(false);
    const open = fakeNetwork({ mimes: null });
    await alignVoices([A], OPTIONS, ENV, deps(open.fetchFn as unknown as typeof fetch, evenAligner));
    expect(open.calls.some((c) => c.method === 'PUT')).toBe(false);
  });

  it('an unsure aligner writes NO file (the app falls back) and does not fail the run', async () => {
    const [pa] = await paths(A);
    const net = fakeNetwork({ existing: [pa] });
    const unsure = async (jobs: AlignJob[]): Promise<AlignResult[]> => jobs.map((j) => ({ id: j.id, error: 'low_confidence(word 0.10, line 0.40)' }));
    const summary = await alignVoices([A], OPTIONS, ENV, deps(net.fetchFn as unknown as typeof fetch, unsure));
    expect(net.uploads()).toHaveLength(0);
    expect(summary.rejected).toEqual([{ text: A.text, reason: expect.stringContaining('low_confidence') }]);
    expect(summary.failed).toEqual([]);
    expect(formatSummary(summary).join('\n')).toMatch(/REJECTED/);
  });

  it('an aligner exception (e.g. ffmpeg missing) is a FAILURE, not a quiet rejection', async () => {
    const [pa] = await paths(A);
    const net = fakeNetwork({ existing: [pa] });
    const broken = async (jobs: AlignJob[]): Promise<AlignResult[]> => jobs.map((j) => ({ id: j.id, error: "exception: [Errno 2] No such file or directory: 'ffmpeg'" }));
    const summary = await alignVoices([A], OPTIONS, ENV, deps(net.fetchFn as unknown as typeof fetch, broken));
    expect(summary.failed).toHaveLength(1);
    expect(summary.rejected).toHaveLength(0);
    expect(net.uploads()).toHaveLength(0);
  });

  it('refuses aligner output that fails validation (out of order, wrong count)', async () => {
    const [pa, pb] = await paths(A, B);
    const net = fakeNetwork({ existing: [pa, pb] });
    const bad = async (jobs: AlignJob[]): Promise<AlignResult[]> => [
      { id: jobs[0].id, dur: 2000, w: [[500, 600], [100, 200], [900, 1000]] }, // starts out of order
      { id: jobs[1].id, dur: 2000, w: [[100, 200]] }, // wrong count
    ];
    const summary = await alignVoices([A, B], OPTIONS, ENV, deps(net.fetchFn as unknown as typeof fetch, bad));
    expect(net.uploads()).toHaveLength(0);
    expect(summary.rejected).toHaveLength(2);
  });

  it('a failed download is a failure (exit 1), the rest of the batch still goes', async () => {
    const [pa, pb] = await paths(A, B);
    const net = fakeNetwork({ existing: [pa, pb], downloadFails: [pa] });
    const summary = await alignVoices([A, B], OPTIONS, ENV, deps(net.fetchFn as unknown as typeof fetch, evenAligner));
    expect(summary.failed).toHaveLength(1);
    expect(summary.aligned).toBe(1);
  });

  it('a line the aligner never answers is a failure, not silence', async () => {
    const [pa] = await paths(A);
    const net = fakeNetwork({ existing: [pa] });
    const summary = await alignVoices([A], OPTIONS, ENV, deps(net.fetchFn as unknown as typeof fetch, async () => []));
    expect(summary.failed).toEqual([{ text: A.text, reason: 'aligner gave no answer' }]);
  });

  it('--limit times at most N lines', async () => {
    const ps = await paths(A, B, C);
    const net = fakeNetwork({ existing: ps });
    const summary = await alignVoices([A, B, C], { ...OPTIONS, limit: 2 }, ENV, deps(net.fetchFn as unknown as typeof fetch, evenAligner));
    expect(summary.aligned).toBe(2);
  });

  it('--realign re-times only files made by an older aligner', async () => {
    const [pa, pb] = await paths(A, B);
    const current = { v: 1, by: ALIGNER_VERSION, n: 3, dur: 1100, w: [[0, 100], [200, 300], [400, 500]] };
    const old = { v: 1, by: 'w2v-fr-0', n: 4, dur: 1500, w: [[0, 100], [200, 300], [400, 500], [600, 700]] };
    const net = fakeNetwork({
      existing: [pa, timingsPathFor(pa), pb, timingsPathFor(pb)],
      storedTimings: { [timingsPathFor(pa)]: current, [timingsPathFor(pb)]: old },
    });
    const summary = await alignVoices([A, B], { ...OPTIONS, realign: true }, ENV, deps(net.fetchFn as unknown as typeof fetch, evenAligner));
    expect(summary.aligned).toBe(1);
    expect(net.uploads()[0].url).toContain(timingsPathFor(pb));
  });

  it('stops quietly and reports it when the bucket check is refused', async () => {
    const fetchFn = vi.fn(async () => new Response('forbidden', { status: 403 }));
    const summary = await alignVoices([A], OPTIONS, ENV, deps(fetchFn as unknown as typeof fetch, evenAligner));
    expect(summary.aborted).toMatch(/403/);
  });
});
