// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { createGameStore, isCracked, TRAIL_LENGTH } from '../store';
import { CLEAN_TO_CLEAR, MAX_RECENT, MAX_SLIPS } from '../scoring';

const KEY = 'frenchCoach_test_gameKit';
type S = { a: 'x' | 'y' };
const isS = (v: unknown): v is S => !!v && typeof v === 'object' && ((v as S).a === 'x' || (v as S).a === 'y');
const store = createGameStore<S>(KEY, isS);
const best = (score: number) => ({ score, stars: 2 as const, accuracy: 80 });

beforeEach(() => localStorage.clear());

describe('bests', () => {
  it('keeps the higher score per key and ignores a zero', () => {
    expect(store.getBest('k')).toBeNull();
    expect(store.recordBest('k', best(0))).toBe(false);
    expect(store.recordBest('k', best(50))).toBe(true);
    expect(store.recordBest('k', best(50))).toBe(false);
    expect(store.recordBest('k', best(70))).toBe(true);
    expect(store.getBest('k')?.score).toBe(70);
    expect(store.getBest('other')).toBeNull();
  });
});

describe('the last setup', () => {
  it('is remembered and a bad value is dropped', () => {
    store.saveLast({ a: 'y' });
    expect(store.getLast()).toEqual({ a: 'y' });
    localStorage.setItem(KEY, JSON.stringify({ version: 1, last: { a: 'z' } }));
    expect(store.getLast()).toBeNull();
  });

  it('survives corrupt storage and a version it does not know', () => {
    localStorage.setItem(KEY, '{nope');
    expect(store.getSlipIds().size).toBe(0);
    localStorage.setItem(KEY, JSON.stringify({ version: 9, weak: [{ id: 'q', clean: 0, at: 1 }] }));
    expect(store.getSlipIds().size).toBe(0);
  });
});

describe('my case file', () => {
  it('a miss adds, and the question leaves after enough clean answers in a row', () => {
    store.recordOutcome('q', 'miss', 1);
    expect([...store.getSlipIds()]).toEqual(['q']);
    for (let i = 0; i < CLEAN_TO_CLEAR - 1; i++) store.recordOutcome('q', 'clean');
    expect(store.getSlipIds().has('q')).toBe(true);
    store.recordOutcome('q', 'clean');
    expect(store.getSlipIds().has('q')).toBe(false);
  });

  it('a miss restarts the run, and an assisted answer changes nothing', () => {
    store.recordOutcome('q', 'miss', 1);
    store.recordOutcome('q', 'clean');
    store.recordOutcome('q', 'miss', 2);
    store.recordOutcome('q', 'clean');
    expect(store.getSlipIds().has('q')).toBe(true);
    store.recordOutcome('q', 'assisted');
    store.recordOutcome('q', 'clean');
    expect(store.getSlipIds().has('q')).toBe(false);
    store.recordOutcome('fresh', 'assisted');
    store.recordOutcome('fresh', 'clean');
    expect(store.getSlipIds().has('fresh')).toBe(false);
  });

  it('keeps the newest slips when the list is full', () => {
    for (let i = 0; i < MAX_SLIPS + 5; i++) store.recordOutcome(`q${i}`, 'miss', i);
    const ids = store.getSlipIds();
    expect(ids.size).toBe(MAX_SLIPS);
    expect(ids.has('q0')).toBe(false);
    expect(ids.has(`q${MAX_SLIPS + 4}`)).toBe(true);
  });
});

describe('recent ids', () => {
  it('keeps the latest, without duplicates', () => {
    store.noteRecent(['a', 'b']);
    store.noteRecent(['b', 'c']);
    expect([...store.getRecentIds()]).toEqual(['a', 'b', 'c']);
    store.noteRecent(Array.from({ length: MAX_RECENT + 10 }, (_, i) => `r${i}`));
    expect(store.getRecentIds().size).toBe(MAX_RECENT);
  });
});

describe('trails', () => {
  it('keeps the latest results and says when a kind is cracked', () => {
    for (let i = 0; i < 4; i++) store.recordTrail('age', true);
    expect(isCracked(store.getTrails().age)).toBe(false);
    store.recordTrail('age', true);
    expect(isCracked(store.getTrails().age)).toBe(true);
    for (let i = 0; i < 6; i++) store.recordTrail('age', false);
    expect(isCracked(store.getTrails().age)).toBe(false);
    for (let i = 0; i < 30; i++) store.recordTrail('age', true);
    expect(store.getTrails().age).toHaveLength(TRAIL_LENGTH);
    expect(isCracked(store.getTrails().age)).toBe(true);
  });

  it('ignores a malformed trail', () => {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, trails: { a: 'xyz', b: '101' } }));
    expect(store.getTrails()).toEqual({ b: '101' });
  });
});

describe('what it keeps', () => {
  it('holds ids and numbers only', () => {
    store.recordOutcome('q', 'miss', 1);
    store.recordTrail('age', false);
    store.recordBest('k', best(10));
    const raw = localStorage.getItem(KEY)!;
    expect(raw).not.toMatch(/typed|answer|text/i);
  });
});
