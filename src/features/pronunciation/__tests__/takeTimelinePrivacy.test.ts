// "You, then and now": the learner's own earlier recordings stay on this device and account.
// Nothing that syncs, builds a request body, logs or reports analytics may read them, and the
// store only ever hands a Blob to the local player. Source guards, like notebookPrivacy / labStorePrivacy.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SRC = join(process.cwd(), 'src');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === '__tests__' ? [] : walk(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

const rel = (f: string) => f.slice(SRC.length + 1);
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const read = (f: string) => strip(readFileSync(f, 'utf8'));
const readRel = (f: string) => read(join(SRC, f));

/** Anything that names the store, its key, its types or its player-facing hook. */
const TIMELINE_REF = /frenchCoach_takeTimeline|STORAGE_KEYS\.takeTimeline|takeTimeline\/takeStore|lab\/takeTimeline|useTakeTimeline|keepTimelineTake|TakeMeta|frenchcoach-takes/;

/** The only places allowed to know about it. */
const READERS = new Set([
  'services/persistence/storage.ts', // the key registry
  'services/takeTimeline/takeStore.ts', // the store
  'services/account/accountService.ts', // account deletion
  'domain/pronunciation/lab/takeTimeline.ts', // the pure rules
  'features/pronunciation/useTakeTimeline.ts',
  'features/pronunciation/keepTimelineTake.ts', // the saver (LabPractice, MonthlyCheck)
  'features/pronunciation/ThenAndNow.tsx',
  'features/pronunciation/EarlierTakeLine.tsx',
  'features/pronunciation/thenNowCopy.ts', // dayDiff only
  'features/pronunciation/LabPractice.tsx',
  'features/pronunciation/MonthlyCheck.tsx',
  'features/pronunciation/SoundsHome.tsx', // the home card's wording only
  'screens/LearnSounds.tsx',
]);

describe('"you then and now" recordings stay local', () => {
  it('only the Lab, its store and account deletion name it', () => {
    const offenders = walk(SRC)
      .filter((f) => !READERS.has(rel(f)))
      .filter((f) => TIMELINE_REF.test(read(f)))
      .map(rel);
    expect(offenders).toEqual([]);
  });

  it('no sync module, API client, skill-context builder or telemetry module mentions it', () => {
    const files = [
      ...walk(join(SRC, 'services/sync')),
      ...walk(join(SRC, 'services/api')),
      ...walk(join(SRC, 'services/telemetry')),
      ...walk(join(SRC, 'services/pronunciation')),
      join(SRC, 'services/coach/skillProfileProjection.ts'),
      join(SRC, 'services/coaching/diagnosticEngine.ts'),
    ];
    expect(files.filter((f) => TIMELINE_REF.test(read(f))).map(rel)).toEqual([]);
  });

  it('nothing in the scored pipeline or the exam mentions it', () => {
    const dirs = ['domain/igcse', 'domain/examPronunciation', 'features/exam'].map((d) => join(SRC, d));
    const offenders = dirs.flatMap((d) => walk(d)).filter((f) => TIMELINE_REF.test(read(f))).map(rel);
    expect(offenders).toEqual([]);
  });

  it('its files never touch the network, build a request body, log or track text', () => {
    const files = [
      'services/takeTimeline/takeStore.ts',
      'domain/pronunciation/lab/takeTimeline.ts',
      'features/pronunciation/useTakeTimeline.ts',
      'features/pronunciation/keepTimelineTake.ts',
      'features/pronunciation/ThenAndNow.tsx',
      'features/pronunciation/EarlierTakeLine.tsx',
      'features/pronunciation/thenNowCopy.ts',
    ];
    for (const f of files) {
      const code = readRel(f);
      expect(code, f).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|FormData|apiClient|supabase|WebSocket/);
      expect(code, f).not.toMatch(/\bconsole\./);
      expect(code, f).not.toMatch(/captureError|Sentry/);
    }
  });

  it('the only telemetry is the declared counts-and-enums event, with no sentence, id or text', () => {
    const users = ['features/pronunciation/ThenAndNow.tsx', 'features/pronunciation/EarlierTakeLine.tsx'];
    for (const f of users) {
      const calls = readRel(f).match(/track\(\{[\s\S]*?\}\s*\}\)/g) ?? [];
      expect(calls.length, f).toBeGreaterThan(0);
      for (const call of calls) {
        expect(call, f).toMatch(/name: 'then_now_played'/);
        const props = call.slice(call.indexOf('props:'));
        // exactly the three declared keys — a number, an enum and a count; no sentence, key, id or text
        expect([...props.matchAll(/\b(\w+):/g)].map((m) => m[1]).slice(1)).toEqual(['gap_days', 'source', 'sentences_kept']);
        expect(props, f).not.toMatch(/\.text\b|sentenceKey|\.id\b/);
      }
    }
    for (const f of ['services/takeTimeline/takeStore.ts', 'features/pronunciation/keepTimelineTake.ts', 'features/pronunciation/useTakeTimeline.ts']) {
      expect(readRel(f), f).not.toMatch(/\btrack\(|telemetryService/);
    }
    const telemetry = readRel('services/telemetry/telemetryService.ts');
    expect(telemetry).toMatch(/then_now_played:\s*\['gap_days', 'source', 'sentences_kept'\]/);
  });

  it('the marker key is account-scoped storage, not device-scoped', () => {
    const storage = readFileSync(join(SRC, 'services/persistence/storage.ts'), 'utf8');
    const start = storage.indexOf('const DEVICE_SCOPED');
    const deviceScoped = storage.slice(start, storage.indexOf(']);', start));
    expect(deviceScoped).not.toMatch(/takeTimeline/);
    expect(storage).toMatch(/takeTimeline:\s+'frenchCoach_takeTimeline'/);
  });

  it('a guest keeps nothing: every store entry point checks the account scope first', () => {
    const code = readRel('services/takeTimeline/takeStore.ts');
    expect(code).toMatch(/isAccountScope\(\)/);
    for (const fn of ['keepTake', 'listTakes', 'getTakeAudio', 'deleteSentenceTakes', 'deleteAllTakes']) {
      const body = code.slice(code.indexOf(`function ${fn}(`));
      expect(body.slice(0, 400), fn).toMatch(/accountScope\(\)/);
    }
  });

  it('account deletion erases the audio and the marker', () => {
    const code = readRel('services/account/accountService.ts');
    expect(code).toMatch(/deleteTakesFor\(/);
    expect(code).toMatch(/storageRemove\(STORAGE_KEYS\.takeTimeline\)/);
  });

  it('the only writers are the Lab sentence take and the monthly check, after a refused take is ruled out', () => {
    const writers = walk(SRC).filter((f) => /keepTimelineTake|keepTake\(/.test(read(f))).map(rel).sort();
    expect(writers).toEqual([
      'features/pronunciation/LabPractice.tsx',
      'features/pronunciation/MonthlyCheck.tsx',
      'features/pronunciation/keepTimelineTake.ts',
      'services/takeTimeline/takeStore.ts',
    ]);
    const practice = readRel('features/pronunciation/LabPractice.tsx');
    const refusedGuard = practice.indexOf('if (next.refused === null) {');
    expect(practice.indexOf('keepForThenAndNow(')).toBeGreaterThan(refusedGuard);
    const check = readRel('features/pronunciation/MonthlyCheck.tsx');
    expect(check.indexOf('keepForThenAndNow(')).toBeGreaterThan(check.indexOf('if (take.refused === null) {'));
  });
});
