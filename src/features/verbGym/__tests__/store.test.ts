// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '../../../services/persistence/storage';
import {
  CLEAN_TO_CLEAR, MAX_RECENT, MAX_SLIPS, getBest, getLastSetup, getRecent, getSlipIds, getTallies, noteRecent, recordAttempt, recordRun, recordTally, saveLastSetup,
} from '../store';
import type { Setup } from '../drill';

const run = (over: Partial<Parameters<typeof recordRun>[1]> = {}) => ({ correct: 12, accuracy: 0.9, stars: 3 as const, streak: 7, counts: true, ...over });
const SETUP: Setup = { mode: 'mixed', level: 'B1', forms: ['present', 'subjonctif'], pool: 'irregular', focus: 'any' };

beforeEach(() => localStorage.clear());

describe('bests', () => {
  it('start empty and keep the best streak and the most right separately', () => {
    expect(getBest('type')).toBeNull();
    expect(recordRun('type', run())).toEqual({ newStreak: true, newCorrect: true });
    expect(recordRun('type', run({ correct: 10, streak: 9 }))).toEqual({ newStreak: true, newCorrect: false });
    expect(recordRun('type', run({ correct: 15, streak: 3, accuracy: 0.8, stars: 2 }))).toEqual({ newStreak: false, newCorrect: true });
    expect(getBest('type')).toEqual({ correct: 15, accuracy: 80, stars: 2, streak: 9 });
    expect(getBest('say')).toBeNull();
  });

  it('a short run can still set a streak but never a most-right', () => {
    expect(recordRun('say', run({ counts: false, correct: 4, streak: 4 }))).toEqual({ newStreak: true, newCorrect: false });
    expect(getBest('say')).toMatchObject({ correct: 0, streak: 4 });
  });

  it('an empty run keeps nothing', () => {
    expect(recordRun('hear', run({ correct: 0, streak: 0 }))).toEqual({ newStreak: false, newCorrect: false });
    expect(getBest('hear')).toBeNull();
  });
});

describe('the last setup', () => {
  it('is remembered, and a bad stored value is ignored', () => {
    expect(getLastSetup()).toBeNull();
    saveLastSetup(SETUP);
    expect(getLastSetup()).toEqual(SETUP);
    localStorage.setItem(STORAGE_KEYS.verbGym, JSON.stringify({ version: 1, last: { ...SETUP, forms: ['nonsense'] }, bests: {}, weak: [], recent: [], tallies: {} }));
    expect(getLastSetup()).toBeNull();
  });

  it('survives a corrupt or foreign payload', () => {
    localStorage.setItem(STORAGE_KEYS.verbGym, '{not json');
    expect(getSlipIds().size).toBe(0);
    localStorage.setItem(STORAGE_KEYS.verbGym, JSON.stringify({ version: 2, weak: [{ id: 'x', clean: 0, at: 1 }] }));
    expect(getSlipIds().size).toBe(0);
  });
});

describe('my slips', () => {
  it('a miss adds a pair, clean answers clear it', () => {
    recordAttempt('manger|present', false, 1);
    expect([...getSlipIds()]).toEqual(['manger|present']);
    for (let i = 0; i < CLEAN_TO_CLEAR - 1; i++) recordAttempt('manger|present', true);
    expect(getSlipIds().has('manger|present')).toBe(true);
    recordAttempt('manger|present', true);
    expect(getSlipIds().size).toBe(0);
  });

  it('a miss in the middle restarts the clean run', () => {
    recordAttempt('a|present', false, 1);
    recordAttempt('a|present', true);
    recordAttempt('a|present', false, 2);
    recordAttempt('a|present', true);
    expect(getSlipIds().has('a|present')).toBe(true);
  });

  it('a clean answer on a pair that was never missed writes nothing', () => {
    recordAttempt('b|present', true);
    expect(localStorage.getItem(STORAGE_KEYS.verbGym)).toBeNull();
  });

  it('keeps the most recent slips when the list is full', () => {
    for (let i = 0; i < MAX_SLIPS + 5; i++) recordAttempt(`v${i}|present`, false, i);
    const ids = getSlipIds();
    expect(ids.size).toBe(MAX_SLIPS);
    expect(ids.has('v0|present')).toBe(false);
    expect(ids.has(`v${MAX_SLIPS + 4}|present`)).toBe(true);
  });
});

describe('recent questions and tallies', () => {
  it('keeps the newest, once each', () => {
    noteRecent('a|present|je');
    noteRecent('b|present|je');
    noteRecent('a|present|je');
    expect(getRecent()).toEqual(['b|present|je', 'a|present|je']);
    for (let i = 0; i < MAX_RECENT + 10; i++) noteRecent(`k${i}`);
    expect(getRecent()).toHaveLength(MAX_RECENT);
  });

  it('adds up how each tense has gone', () => {
    recordTally('present', 1);
    recordTally('present', 0.5);
    recordTally('imparfait', 0);
    expect(getTallies()).toEqual({ present: { n: 2, credit: 1.5 }, imparfait: { n: 1, credit: 0 } });
  });

  it('stores ids and numbers, never what was typed', () => {
    recordAttempt('manger|present', false);
    recordTally('present', 0);
    noteRecent('manger|present|je');
    saveLastSetup(SETUP);
    const raw = localStorage.getItem(STORAGE_KEYS.verbGym)!;
    expect(Object.keys(JSON.parse(raw)).sort()).toEqual(['bests', 'last', 'recent', 'tallies', 'version', 'weak']);
  });
});
