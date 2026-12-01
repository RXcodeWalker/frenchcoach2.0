/**
 * Melody Mirror alignment on synthetic utterances with a known melody
 * (plan §6): a "learner" saying the same vowels at another speed, with a
 * pause, a higher voice and a different vocal tract lands on the native
 * clock; alignment never erases a real difference; a different utterance
 * or an unclear take is flagged, not drawn as if it matched.
 */
import { describe, expect, it } from 'vitest';
import { analyseVoice, buildMelody, nativeMelody, type MelodyPoint } from '../buildMelody';
import { FS, VOWELS, addNoise, rng, synthUtterance, type VowelSegment } from '../../dsp/__tests__/synth';

const ORDER = ['i', 'a', 'u', 'e', 'o'] as const;

/** Native melody as a function of phonetic position p ∈ [0, 1]: rise, then a final fall (a declarative). */
const declarative = (p: number) => (p < 0.6 ? 130 * 2 ** ((p / 0.6) * (4 / 12)) : 130 * 2 ** ((4 - ((p - 0.6) / 0.4) * 9) / 12));
/** Same rise, but the end goes up instead of down (a question). */
const question = (p: number) => (p < 0.6 ? declarative(p) : 130 * 2 ** ((4 + ((p - 0.6) / 0.4) * 5) / 12));

interface Utterance {
  vowels: readonly (keyof typeof VOWELS)[];
  durations: number[];
  /** Pause inserted after this vowel index (seconds), if any. */
  pauseAfter?: { index: number; durS: number };
  formantScale?: number;
  semitoneShift?: number;
  melody?: (p: number) => number;
}

/** Builds the samples. The melody follows the vowels: vowel k of n covers positions k/n to (k+1)/n, whatever its length. */
function utter(u: Utterance): Float32Array {
  const lead = 0.25;
  const segs: VowelSegment[] = [{ durS: lead, formants: [], silent: true }];
  const spans: Array<{ t0: number; t1: number; p0: number; p1: number }> = [];
  const count = u.vowels.length;
  let t = lead;
  u.vowels.forEach((v, k) => {
    const d = u.durations[k];
    segs.push({ durS: d, formants: VOWELS[v].map((f) => f * (u.formantScale ?? 1)) });
    spans.push({ t0: t, t1: t + d, p0: k / count, p1: (k + 1) / count });
    t += d;
    if (u.pauseAfter?.index === k) {
      segs.push({ durS: u.pauseAfter.durS, formants: [], silent: true });
      t += u.pauseAfter.durS;
    }
  });
  segs.push({ durS: 0.25, formants: [], silent: true });
  const melody = u.melody ?? declarative;
  const shift = 2 ** ((u.semitoneShift ?? 0) / 12);
  const f0At = (tS: number) => {
    const s = spans.find((x) => tS < x.t1) ?? spans[spans.length - 1];
    const pos = s.p0 + ((Math.max(s.t0, Math.min(s.t1, tS)) - s.t0) / (s.t1 - s.t0)) * (s.p1 - s.p0);
    return melody(pos) * shift;
  };
  return Float32Array.from(synthUtterance(segs, f0At));
}

const NATIVE = utter({ vowels: ORDER, durations: [0.25, 0.25, 0.25, 0.25, 0.25] });
const SLOW_HIGH_LEARNER: Utterance = {
  vowels: ORDER,
  durations: [0.35, 0.15, 0.3, 0.2, 0.45],
  pauseAfter: { index: 1, durS: 0.4 },
  formantScale: 1.15,
  semitoneShift: 7,
};

/** The native line's y at x (linear between points), or null outside it. */
function nativeAt(lines: MelodyPoint[][], x: number): number | null {
  for (const line of lines) {
    for (let k = 1; k < line.length; k++) {
      const [a, b] = [line[k - 1], line[k]];
      if (x >= a.x && x <= b.x) return b.x === a.x ? a.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
    }
  }
  return null;
}

describe('Melody Mirror', () => {
  const native = analyseVoice(NATIVE, FS);

  it('draws the native line alone before any take', () => {
    const view = nativeMelody(native);
    expect(view).not.toBeNull();
    expect(view!.native.flat().length).toBeGreaterThan(50);
    expect(view!.learner).toEqual([]);
    expect(view!.alignment).toBe('none');
    const pts = view!.native.flat();
    // Declarative: it rises, then ends well below where it peaked.
    const peak = Math.max(...pts.map((p) => p.y));
    expect(peak - pts[pts.length - 1].y).toBeGreaterThan(5);
  });

  it('places a slower, higher learner with a pause on the native clock (≥ 90 % of points within 1 semitone)', () => {
    const view = buildMelody(analyseVoice(utter(SLOW_HIGH_LEARNER), FS), native)!;
    expect(view.alignment).toBe('matched');
    expect(view.learnerVoice).toBe('clear');
    const diffs = view.learner.flat().flatMap((p) => {
      const n = nativeAt(view.native, p.x);
      return n === null ? [] : [p.y - n];
    });
    expect(diffs.length).toBeGreaterThan(80);
    // Each voice is relative to its own median; a different timing shifts that median a little.
    const offset = [...diffs].sort((a, b) => a - b)[diffs.length >> 1];
    expect(Math.abs(offset)).toBeLessThan(2);
    const close = diffs.filter((d) => Math.abs(d - offset) <= 1).length / diffs.length;
    expect(close).toBeGreaterThanOrEqual(0.9);
    // The pause leaves a gap: the learner's line is in more than one piece.
    expect(view.learner.length).toBeGreaterThan(1);
  });

  it('never erases a difference: a rising end stays rising after alignment', () => {
    const view = buildMelody(analyseVoice(utter({ ...SLOW_HIGH_LEARNER, melody: question }), FS), native)!;
    const pts = view.learner.flat();
    const end = pts.filter((p) => p.x >= 0.85);
    const bend = pts.filter((p) => p.x >= 0.55 && p.x <= 0.65);
    expect(end.length).toBeGreaterThan(3);
    const meanY = (xs: MelodyPoint[]) => xs.reduce((s, p) => s + p.y, 0) / xs.length;
    // Learner: the end is above the bend. Native: the end is far below it.
    expect(meanY(end)).toBeGreaterThan(meanY(bend));
    const nPts = view.native.flat();
    expect(meanY(nPts.filter((p) => p.x >= 0.85))).toBeLessThan(meanY(nPts.filter((p) => p.x >= 0.55 && p.x <= 0.65)) - 3);
  });

  it('stretches evenly and says "rough" when the take says something else (one held vowel)', () => {
    const other = utter({ vowels: ['a', 'a', 'a', 'a', 'a'], durations: [0.3, 0.3, 0.3, 0.3, 0.3], semitoneShift: 5 });
    const view = buildMelody(analyseVoice(other, FS), native)!;
    expect(view.alignment).toBe('rough');
    expect(view.learner.flat().length).toBeGreaterThan(0);
  });

  it('a noisy but real take still aligns', () => {
    const noisy = Float32Array.from(addNoise(Float64Array.from(utter(SLOW_HIGH_LEARNER)), 20));
    expect(buildMelody(analyseVoice(noisy, FS), native)!.alignment).toBe('matched');
  });

  it('says the take is unclear (and draws no learner line) when there is no clear voice', () => {
    const r = rng(11);
    const hiss = Float32Array.from({ length: FS * 2 }, () => (r() - 0.5) * 0.3);
    const view = buildMelody(analyseVoice(hiss, FS), native)!;
    expect(view.learnerVoice).toBe('unclear');
    expect(view.learner).toEqual([]);
    expect(buildMelody(analyseVoice(new Float32Array(FS), FS), native)!.learnerVoice).toBe('unclear');
  });

  it('draws nothing for a native recording with no speech', () => {
    expect(nativeMelody(analyseVoice(new Float32Array(FS), FS))).toBeNull();
  });
});
