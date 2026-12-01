/**
 * The octave-error pass, on hand-made candidates: a lone wrong octave loses
 * to its neighbours, a real jump that persists is kept, blips are dropped and
 * short gaps bridged.
 */
import { describe, expect, it } from 'vitest';
import { smoothPitch } from '../pitchSmooth';
import type { PitchCandidate } from '../pitch';

const c = (f0: number, aperiodicity = 0.05): PitchCandidate => ({ f0, aperiodicity });
const HOP = 0.01;

describe('smoothPitch', () => {
  it('corrects a lone octave jump when the right period is a candidate', () => {
    const frames = Array.from({ length: 20 }, () => [c(150)]);
    frames[10] = [c(300, 0.04), c(150, 0.06)];
    const out = smoothPitch(frames, HOP);
    expect(out[10]).toBeCloseTo(150, 0);
  });

  it('keeps a real step that persists', () => {
    const frames = [...Array.from({ length: 15 }, () => [c(150), c(75, 0.1)]), ...Array.from({ length: 15 }, () => [c(220), c(110, 0.1)])];
    const out = smoothPitch(frames, HOP);
    expect(out[5]).toBeCloseTo(150, 0);
    expect(out[25]).toBeCloseTo(220, 0);
  });

  it('drops a voiced blip and bridges a short gap, but not a long one', () => {
    const empty = (): PitchCandidate[] => [];
    const voiced = (n: number) => Array.from({ length: n }, () => [c(150)]);
    const frames = [...voiced(10), ...Array.from({ length: 3 }, empty), ...voiced(10), ...Array.from({ length: 20 }, empty), ...voiced(2), ...Array.from({ length: 20 }, empty)];
    const out = smoothPitch(frames, HOP);
    expect(out.slice(10, 13).every((v) => v !== null)).toBe(true);
    expect(out.slice(23, 43).every((v) => v === null)).toBe(true);
    expect(out.slice(43, 45)).toEqual([null, null]);
  });
});
