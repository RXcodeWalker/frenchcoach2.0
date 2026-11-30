import { describe, expect, it } from 'vitest';
import {
  activeWordAt,
  parseWordTimings,
  timedWords,
  timingsPathFor,
  timingsUrlFor,
  TRAILING_HOLD_MS,
  type WordTimings,
} from '../wordTimings';
import { voiceObjectPath } from '../voiceKey';

const valid = { v: 1, by: 'w2v-fr-1', n: 3, dur: 2000, w: [[100, 500], [520, 900], [1000, 1700]] };

describe('timingsPathFor', () => {
  it('is the MP3 path with only the extension changed (the key scheme is untouched)', async () => {
    const mp3 = await voiceObjectPath('Je m’appelle Léa.', 'henri');
    expect(mp3).toMatch(/^v2\/henri\/[0-9a-f]{32}\.mp3$/);
    expect(timingsPathFor(mp3)).toBe(mp3.replace(/\.mp3$/, '.json'));
  });
  it('refuses a path that is not an MP3', () => {
    expect(() => timingsPathFor('v2/henri/abc.json')).toThrow();
  });
  it('maps a public URL the same way', () => {
    expect(timingsUrlFor('https://x.supabase.co/storage/v1/object/public/tts-audio/v2/henri/ab.mp3')).toBe(
      'https://x.supabase.co/storage/v1/object/public/tts-audio/v2/henri/ab.json',
    );
  });
});

describe('timedWords', () => {
  it('splits the key-normalised text on spaces', () => {
    expect(timedWords("  Il  y a un\tchat. ")).toEqual(['Il', 'y', 'a', 'un', 'chat.']);
    expect(timedWords('   ')).toEqual([]);
  });
});

describe('parseWordTimings', () => {
  it('accepts a valid file', () => {
    expect(parseWordTimings(valid, 3)).toEqual(valid);
    expect(parseWordTimings(valid)).toEqual(valid);
  });
  it.each([
    ['not an object', 'x'],
    ['null', null],
    ['wrong version', { ...valid, v: 2 }],
    ['no aligner name', { ...valid, by: undefined }],
    ['n does not match w', { ...valid, n: 4 }],
    ['zero words', { ...valid, n: 0, w: [] }],
    ['end before start', { ...valid, w: [[100, 500], [900, 520], [1000, 1700]] }],
    ['starts out of order', { ...valid, w: [[600, 700], [520, 900], [1000, 1700]] }],
    ['negative start', { ...valid, w: [[-5, 500], [520, 900], [1000, 1700]] }],
    ['a non-number', { ...valid, w: [[100, 'x'], [520, 900], [1000, 1700]] }],
    ['a triple', { ...valid, w: [[100, 500, 1], [520, 900], [1000, 1700]] }],
    ['longer than its audio', { ...valid, dur: 1000 }],
    ['not an array', { ...valid, w: 'abc' }],
  ])('rejects: %s', (_label, raw) => {
    expect(parseWordTimings(raw)).toBeNull();
  });
  it('rejects a file for a different number of shown words', () => {
    expect(parseWordTimings(valid, 4)).toBeNull();
  });
  it('allows the last word to overrun the audio by the slack only', () => {
    expect(parseWordTimings({ ...valid, dur: 1650 })).not.toBeNull();
    expect(parseWordTimings({ ...valid, dur: 1500 })).toBeNull();
  });
});

describe('activeWordAt', () => {
  const t = valid as unknown as WordTimings;
  it('is -1 before the first word', () => {
    expect(activeWordAt(t, 0)).toBe(-1);
    expect(activeWordAt(t, 99)).toBe(-1);
  });
  it('finds the word at each boundary (within a millisecond)', () => {
    expect(activeWordAt(t, 100)).toBe(0);
    expect(activeWordAt(t, 499)).toBe(0);
    expect(activeWordAt(t, 520)).toBe(1);
    expect(activeWordAt(t, 999)).toBe(1);
    expect(activeWordAt(t, 1000)).toBe(2);
    expect(activeWordAt(t, 1700)).toBe(2);
  });
  it('holds the last started word through a gap', () => {
    expect(activeWordAt(t, 510)).toBe(0);
    expect(activeWordAt(t, 950)).toBe(1);
  });
  it('clears once the last word has finished', () => {
    expect(activeWordAt(t, 1700 + TRAILING_HOLD_MS)).toBe(2);
    expect(activeWordAt(t, 1700 + TRAILING_HOLD_MS + 1)).toBe(-1);
  });
  it('ignores NaN', () => {
    expect(activeWordAt(t, Number.NaN)).toBe(-1);
  });
});
