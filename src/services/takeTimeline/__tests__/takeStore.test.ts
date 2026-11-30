// @vitest-environment jsdom
// "You, then and now": the learner's own kept takes. Account scoping, a guest keeping nothing,
// retention through the real planner, eviction honesty and account deletion.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setStorageScope } from '../../persistence/storage';
import { TIMELINE_LIMITS, sentenceKey } from '../../../domain/pronunciation/lab/takeTimeline';
import {
  acknowledgeEviction,
  deleteAllTakes,
  deleteSentenceTakes,
  deleteTakesFor,
  getTakeAudio,
  keepTake,
  listTakes,
  memoryBackend,
  setTakeBackend,
  subscribeTakeTimeline,
  takeTimelineAvailable,
  timelineStatus,
  type TakeBackend,
} from '../takeStore';

const MARKER = (scope: string) => `frenchCoach_takeTimeline::${scope}`;
const audio = (bytes = 8, type = 'audio/webm') => new Blob([new Uint8Array(bytes).fill(7)], { type });
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12, 0, 0);

let backend: TakeBackend;
beforeEach(() => {
  localStorage.clear();
  backend = memoryBackend();
  setTakeBackend(backend);
  setStorageScope('user-a');
});
afterEach(() => {
  setTakeBackend(null);
  vi.unstubAllGlobals();
});

describe('a guest keeps nothing', () => {
  it('writes nothing, reads nothing and never opens the backend', async () => {
    const spy: TakeBackend = {
      put: vi.fn(),
      allMeta: vi.fn(async () => []),
      meta: vi.fn(),
      audio: vi.fn(),
      delete: vi.fn(),
    };
    setTakeBackend(spy);
    setStorageScope('guest');
    expect(takeTimelineAvailable()).toBe(false);
    expect(await keepTake({ text: 'Bonjour.', audio: audio() })).toBe(false);
    expect(await listTakes()).toEqual([]);
    expect(await getTakeAudio('anything')).toBeNull();
    expect(await timelineStatus()).toEqual({ takes: [], evicted: false });
    await deleteAllTakes();
    await deleteSentenceTakes('x');
    for (const fn of Object.values(spy)) expect(fn).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
  });
});

describe('keeping a take', () => {
  it('stores the recording and its sentence and day, and plays back what was kept', async () => {
    expect(await keepTake({ text: 'Bonjour, ça va ?', audio: audio(5, 'audio/mp4'), now: at(2026, 9, 14) })).toBe(true);
    const [take] = await listTakes();
    expect(take).toMatchObject({ text: 'Bonjour, ça va ?', day: '2026-09-14', bytes: 5, mime: 'audio/mp4', sentenceKey: sentenceKey('Bonjour, ça va ?') });
    const blob = await getTakeAudio(take.id);
    expect(blob?.type).toBe('audio/mp4');
    expect(new Uint8Array(await blob!.arrayBuffer())).toEqual(new Uint8Array(5).fill(7));
  });

  it('keeps two takes of one sentence from different days side by side, and only the latest of one day', async () => {
    await keepTake({ text: 'Bonjour.', audio: audio(), now: at(2026, 9, 14) });
    await keepTake({ text: 'Bonjour.', audio: audio(), now: at(2026, 11, 29) });
    await keepTake({ text: 'Bonjour.', audio: audio(9), now: at(2026, 11, 29) });
    const takes = await listTakes();
    expect(takes.map((t) => t.day).sort()).toEqual(['2026-09-14', '2026-11-29']);
    expect(takes.find((t) => t.day === '2026-11-29')?.bytes).toBe(9);
    expect((await backend.allMeta()).length).toBe(2);
  });

  it('keeps the first take for good however many come after', async () => {
    for (let i = 0; i < 25; i += 1) await keepTake({ text: 'Bonjour.', audio: audio(), now: new Date(2026, 0, 1 + i * 4, 12) });
    const takes = await listTakes();
    expect(takes.length).toBeLessThanOrEqual(TIMELINE_LIMITS.perSentence);
    expect(takes.map((t) => t.day)).toContain('2026-01-01');
    expect(await backend.allMeta()).toHaveLength(takes.length); // the dropped rows (and audio) are really deleted
  });

  it('refuses an empty recording, one too long to be a sentence, and an empty sentence', async () => {
    expect(await keepTake({ text: 'Bonjour.', audio: audio(0) })).toBe(false);
    expect(await keepTake({ text: 'Bonjour.', audio: audio(TIMELINE_LIMITS.clipBytes + 1) })).toBe(false);
    expect(await keepTake({ text: '  . ', audio: audio() })).toBe(false);
    expect(await listTakes()).toEqual([]);
  });

  it('never throws and never blocks practice when storage fails (full quota, broken IndexedDB)', async () => {
    setTakeBackend({ ...memoryBackend(), put: async () => { throw new DOMException('full', 'QuotaExceededError'); } });
    await expect(keepTake({ text: 'Bonjour.', audio: audio() })).resolves.toBe(false);
  });

  it('keeps nothing if the learner signs out while the take is being read', async () => {
    const pending = keepTake({ text: 'Bonjour.', audio: audio() });
    setStorageScope('guest');
    expect(await pending).toBe(false);
    expect(await backend.allMeta()).toEqual([]);
  });

  it('asks the browser to keep the storage, once', async () => {
    const persist = vi.fn(async () => true);
    vi.stubGlobal('navigator', { ...navigator, storage: { persist } });
    await keepTake({ text: 'Bonjour.', audio: audio(), now: at(2026, 9, 14) });
    await keepTake({ text: 'Merci.', audio: audio(), now: at(2026, 9, 15) });
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it('tells subscribers when something was kept', async () => {
    const listener = vi.fn();
    const off = subscribeTakeTimeline(listener);
    await keepTake({ text: 'Bonjour.', audio: audio() });
    off();
    expect(listener).toHaveBeenCalled();
  });
});

describe('account scoping', () => {
  it('one account never sees, plays or deletes another’s takes, and its own come back on sign-in', async () => {
    await keepTake({ text: 'Bonjour.', audio: audio(), now: at(2026, 9, 14) });
    const [mine] = await listTakes();

    setStorageScope('user-b');
    expect(await listTakes()).toEqual([]);
    expect(await getTakeAudio(mine.id)).toBeNull();
    expect((await timelineStatus()).evicted).toBe(false);
    await deleteAllTakes();
    await keepTake({ text: 'Merci.', audio: audio(), now: at(2026, 9, 15) });
    expect((await listTakes()).map((t) => t.text)).toEqual(['Merci.']);

    setStorageScope('user-a');
    expect((await listTakes()).map((t) => t.text)).toEqual(['Bonjour.']);
    expect(await getTakeAudio(mine.id)).not.toBeNull();
  });

  it('signing out hides the takes without deleting them', async () => {
    await keepTake({ text: 'Bonjour.', audio: audio() });
    setStorageScope('guest');
    expect(await listTakes()).toEqual([]);
    expect((await backend.allMeta()).length).toBe(1);
  });
});

describe('deleting', () => {
  it('deletes one sentence’s takes, or all of the account’s, and its audio with them', async () => {
    await keepTake({ text: 'Bonjour.', audio: audio(), now: at(2026, 9, 14) });
    await keepTake({ text: 'Merci.', audio: audio(), now: at(2026, 9, 15) });
    await deleteSentenceTakes(sentenceKey('Bonjour.'));
    expect((await listTakes()).map((t) => t.text)).toEqual(['Merci.']);
    await deleteAllTakes();
    expect(await listTakes()).toEqual([]);
    expect(await backend.allMeta()).toEqual([]);
    expect(localStorage.getItem(MARKER('user-a'))).toBeNull();
  });

  it('deleteTakesFor erases an account’s takes whoever is active, and leaves other accounts alone (account deletion)', async () => {
    await keepTake({ text: 'Bonjour.', audio: audio() });
    setStorageScope('user-b');
    await keepTake({ text: 'Merci.', audio: audio() });
    await deleteTakesFor('user-a');
    const rows = await backend.allMeta();
    expect(rows.map((r) => r.scope)).toEqual(['user-b']);
    await deleteTakesFor('guest'); // a guest scope owns nothing and is never a target
    expect(await backend.allMeta()).toHaveLength(1);
  });
});

describe('browser eviction is told honestly', () => {
  it('says so when takes were kept and the browser has cleared them, once acknowledged says nothing', async () => {
    await keepTake({ text: 'Bonjour.', audio: audio(), now: at(2026, 9, 14) });
    expect(JSON.parse(localStorage.getItem(MARKER('user-a'))!)).toMatchObject({ count: 1, keptSince: '2026-09-14' });
    expect((await timelineStatus()).evicted).toBe(false);

    setTakeBackend(memoryBackend()); // IndexedDB wiped, localStorage not
    expect((await timelineStatus()).evicted).toBe(true);
    acknowledgeEviction();
    expect((await timelineStatus()).evicted).toBe(false);
  });

  it('a deliberate delete-all is not an eviction', async () => {
    await keepTake({ text: 'Bonjour.', audio: audio() });
    await deleteAllTakes();
    expect((await timelineStatus()).evicted).toBe(false);
  });
});
