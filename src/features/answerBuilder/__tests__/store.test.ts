// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from '../../../services/persistence/storage';
import { DEFAULT_SETUP } from '../engine';
import {
  MAX_RECENT, MAX_TRIES, MIN_TRIES, getBuilt, getLastSetup, getRecent, noteRecent, recordAnswer, saveLastSetup, suggestedPractice,
} from '../store';

beforeEach(() => localStorage.clear());

const raw = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.answerBuilder) ?? 'null');

describe('Answer Builder storage', () => {
  it('starts empty', () => {
    expect(getLastSetup()).toBeNull();
    expect(getBuilt()).toBe(0);
    expect(getRecent()).toEqual([]);
    expect(suggestedPractice()).toBeNull();
  });

  it('remembers the setup, and drops a stored one it cannot read', () => {
    saveLastSetup({ level: 'B1', practice: 'linking', english: false });
    expect(getLastSetup()).toEqual({ level: 'B1', practice: 'linking', english: false });
    localStorage.setItem(STORAGE_KEYS.answerBuilder, JSON.stringify({ version: 1, last: { level: 'C2', practice: 'x', english: 1 } }));
    expect(getLastSetup()).toBeNull();
    localStorage.setItem(STORAGE_KEYS.answerBuilder, '{not json');
    expect(getLastSetup()).toBeNull();
    localStorage.setItem(STORAGE_KEYS.answerBuilder, JSON.stringify({ version: 9 }));
    expect(getBuilt()).toBe(0);
  });

  it('keeps the newest recent prompts, once each', () => {
    noteRecent(['a', 'b', 'c']);
    noteRecent(['b', 'd']);
    expect(getRecent()).toEqual(['a', 'c', 'b', 'd']);
    noteRecent(Array.from({ length: MAX_RECENT + 5 }, (_, i) => `p${i}`));
    expect(getRecent()).toHaveLength(MAX_RECENT);
    expect(getRecent()[MAX_RECENT - 1]).toBe(`p${MAX_RECENT + 4}`);
  });

  it('counts answers built and which parts went wrong first, never what was said', () => {
    recordAnswer(['opinion', 'reason', 'example', 'timeFrame', 'connective'], ['connective']);
    recordAnswer(['connective'], []);
    expect(getBuilt()).toBe(2);
    expect(raw().tries.connective).toEqual([1, 0]);
    expect(raw().tries.opinion).toEqual([0]);
    expect(Object.keys(raw()).sort()).toEqual(['built', 'last', 'recent', 'tries', 'version']);
  });

  it('keeps only the latest tries of a part', () => {
    for (let i = 0; i < MAX_TRIES + 7; i++) recordAnswer(['example'], i < 7 ? ['example'] : []);
    expect(raw().tries.example).toHaveLength(MAX_TRIES);
    expect(raw().tries.example.every((n: number) => n === 0)).toBe(true);
  });

  it('suggests practice only for a part that keeps tripping the learner', () => {
    for (let i = 0; i < MIN_TRIES - 1; i++) recordAnswer(['connective'], ['connective']);
    expect(suggestedPractice()).toBeNull(); // too few tries to say
    recordAnswer(['connective'], ['connective']);
    expect(suggestedPractice()).toEqual({ slot: 'connective', practice: 'linking' });
  });

  it('picks the part with the highest share, and none when the slips are rare', () => {
    for (let i = 0; i < 10; i++) recordAnswer(['example', 'timeFrame'], i < 5 ? ['example'] : i < 8 ? ['timeFrame'] : []);
    expect(suggestedPractice()).toEqual({ slot: 'example', practice: 'examples' });
    localStorage.clear();
    for (let i = 0; i < 10; i++) recordAnswer(['reason'], i === 0 ? ['reason'] : []);
    expect(suggestedPractice()).toBeNull();
  });

  it('uses its own key and nothing else', () => {
    saveLastSetup(DEFAULT_SETUP);
    recordAnswer(['opinion'], []);
    noteRecent(['x']);
    expect(Object.keys(localStorage).filter(k => k.includes('answerBuilder'))).toHaveLength(1);
  });
});
