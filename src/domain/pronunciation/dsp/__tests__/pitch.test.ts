/**
 * Melody Mirror's pitch tracker on synthetic signals with a known f0
 * (plan §6): ≥ 95 % of voiced frames within 3 %, and noise/silence unvoiced.
 */
import { describe, expect, it } from 'vitest';
import { analysePitchFrames, trackPitch } from '../pitch';
import { FS, VOWELS, addNoise, harmonics, rng, sine, synthUtterance, synthVowel } from './synth';

/** Share of frames whose f0 is within `tol` of `truth(t)`, among the frames that have a truth. */
function withinTolerance(x: Float64Array, truth: (tS: number) => number, tol = 0.03): { share: number; voiced: number; frames: number } {
  const track = trackPitch(x, FS);
  // Skip the edges, where the analysis window runs off the signal.
  const inner = track.f0.slice(2, -2);
  const voiced = inner.filter((f) => f !== null).length;
  let ok = 0;
  inner.forEach((f, k) => {
    if (f === null) return;
    const t = track.startS + (k + 2) * track.hopS;
    if (Math.abs(f - truth(t)) / truth(t) <= tol) ok++;
  });
  return { share: voiced ? ok / voiced : 0, voiced, frames: inner.length };
}

describe('pitch tracker (YIN)', () => {
  it.each([60, 80, 100, 150, 220, 300, 400, 500])('a %d Hz sine: ≥ 95 %% of frames within 3 %%', (f0) => {
    const r = withinTolerance(sine(f0, 0.6), () => f0);
    expect(r.voiced / r.frames).toBeGreaterThan(0.95);
    expect(r.share).toBeGreaterThanOrEqual(0.95);
  });

  it.each([90, 130, 200, 260, 350])('a %d Hz glottal-pulse vowel, clean and at 20/10 dB SNR', (f0) => {
    for (const formants of [VOWELS.i, VOWELS.a, VOWELS.u]) {
      const clean = synthVowel([...formants], f0, 0.6);
      for (const x of [clean, addNoise(clean, 20), addNoise(clean, 10)]) {
        const r = withinTolerance(x, () => f0);
        expect(r.voiced / r.frames).toBeGreaterThan(0.9);
        expect(r.share).toBeGreaterThanOrEqual(0.95);
      }
    }
  });

  it('finds a missing fundamental (harmonics 2–6 only, as a phone high-pass leaves it)', () => {
    const r = withinTolerance(harmonics(120, [2, 3, 4, 5, 6], 0.6), () => 120);
    expect(r.share).toBeGreaterThanOrEqual(0.95);
  });

  it('is not fooled by a strong second harmonic (octave trap)', () => {
    const r = withinTolerance(harmonics(150, [1, 2], 0.6, [0.4, 1]), () => 150);
    expect(r.share).toBeGreaterThanOrEqual(0.95);
  });

  it('follows a glide from 120 to 240 Hz frame by frame', () => {
    const dur = 1;
    const f0At = (t: number) => 120 * 2 ** Math.min(1, Math.max(0, t / dur));
    const x = synthUtterance([{ durS: dur, formants: [...VOWELS.a] }], f0At);
    const r = withinTolerance(x, f0At);
    expect(r.share).toBeGreaterThanOrEqual(0.95);
  });

  it('calls white noise and silence unvoiced', () => {
    const r = rng(3);
    const noise = new Float64Array(FS).map(() => r() - 0.5);
    const silence = new Float64Array(FS);
    for (const x of [noise, silence]) {
      const f0 = trackPitch(x, FS).f0;
      expect(f0.filter((v) => v === null).length / f0.length).toBeGreaterThanOrEqual(0.95);
    }
  });

  it('breaks the line over a pause but bridges a short gap', () => {
    const seg = (durS: number, silent = false) => ({ durS, formants: [...VOWELS.a], silent });
    const long = trackPitch(synthUtterance([seg(0.3), seg(0.3, true), seg(0.3)], () => 150), FS).f0;
    const mid = long.slice(Math.round(0.4 / 0.01), Math.round(0.5 / 0.01));
    expect(mid.every((v) => v === null)).toBe(true);
    const short = trackPitch(synthUtterance([seg(0.3), seg(0.04, true), seg(0.3)], () => 150), FS).f0;
    const around = short.slice(Math.round(0.27 / 0.01), Math.round(0.33 / 0.01));
    expect(around.every((v) => v !== null)).toBe(true);
  });

  it('returns nothing for a clip shorter than one analysis frame', () => {
    expect(analysePitchFrames(new Float64Array(100), FS).candidates).toEqual([]);
  });
});
