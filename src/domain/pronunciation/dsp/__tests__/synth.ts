/**
 * Test-only signal generators with known answers: tones, harmonic complexes,
 * and source–filter vowels (a glottal pulse train through formant resonators),
 * optionally as a sequence of vowel segments with a pitch contour.
 */

export const FS = 16_000;

/** Deterministic PRNG so noisy tests never flake. */
export function rng(seed = 1): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalise(x: Float64Array, peak = 0.5): Float64Array {
  let m = 0;
  for (const v of x) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < x.length; i++) x[i] *= peak / m;
  return x;
}

/** Adds white (approx. Gaussian) noise at `snrDb` relative to the signal's power. */
export function addNoise(x: Float64Array, snrDb: number, seed = 7): Float64Array {
  const r = rng(seed);
  let p = 0;
  for (const v of x) p += v * v;
  p /= x.length;
  const sd = Math.sqrt(p / 10 ** (snrDb / 10));
  const out = Float64Array.from(x);
  for (let i = 0; i < out.length; i++) {
    let u = 0;
    for (let j = 0; j < 6; j++) u += r();
    out[i] += sd * (u - 3) * Math.SQRT2;
  }
  return out;
}

export function sine(f0: number, durS: number, fs = FS): Float64Array {
  const n = Math.round(durS * fs);
  const x = new Float64Array(n);
  for (let i = 0; i < n; i++) x[i] = 0.5 * Math.sin((2 * Math.PI * f0 * i) / fs);
  return x;
}

/** Sum of harmonics `orders` of f0 with the given amplitudes (default 1). */
export function harmonics(f0: number, orders: number[], durS: number, amps?: number[], fs = FS): Float64Array {
  const n = Math.round(durS * fs);
  const x = new Float64Array(n);
  orders.forEach((h, k) => {
    const a = amps?.[k] ?? 1;
    for (let i = 0; i < n; i++) x[i] += a * Math.sin((2 * Math.PI * f0 * h * i) / fs + k);
  });
  return normalise(x);
}

export interface VowelSegment {
  durS: number;
  /** F1, F2, F3… in Hz. */
  formants: number[];
  /** Bandwidths; default 80/100/140… */
  bandwidths?: number[];
  /** Silence instead of a vowel. */
  silent?: boolean;
}

/**
 * A glottal-pulse source (Rosenberg pulse, differentiated for lip radiation)
 * with `f0At(tS)` Hz, filtered segment by segment through second-order
 * resonators. Returns the samples.
 */
export function synthUtterance(segments: VowelSegment[], f0At: (tS: number) => number, fs = FS): Float64Array {
  const n = Math.round(segments.reduce((s, g) => s + g.durS, 0) * fs);
  const src = new Float64Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    phase += f0At(i / fs) / fs;
    if (phase >= 1) phase -= 1;
    const t = phase;
    const open = 0.6;
    const rise = open * 0.67;
    src[i] = t < rise ? 0.5 * (1 - Math.cos((Math.PI * t) / rise)) : t < open ? Math.cos((Math.PI * (t - rise)) / (open - rise) / 2) : 0;
  }
  for (let i = n - 1; i > 0; i--) src[i] -= src[i - 1];

  const out = new Float64Array(n);
  let start = 0;
  const state: Array<[number, number]> = [];
  for (const seg of segments) {
    const len = Math.round(seg.durS * fs);
    const end = Math.min(n, start + len);
    if (!seg.silent) {
      const coeffs = seg.formants.map((F, k) => {
        const B = seg.bandwidths?.[k] ?? 80 + 30 * k;
        const r = Math.exp((-Math.PI * B) / fs);
        const a1 = 2 * r * Math.cos((2 * Math.PI * F) / fs);
        const a2 = -r * r;
        return { a1, a2, g: 1 - a1 - a2 };
      });
      for (let i = start; i < end; i++) {
        let v = src[i];
        coeffs.forEach((c, k) => {
          const s = state[k] ?? [0, 0];
          const y = c.g * v + c.a1 * s[0] + c.a2 * s[1];
          state[k] = [y, s[0]];
          v = y;
        });
        out[i] = v;
      }
    }
    start = end;
  }
  return normalise(out);
}

/** One steady vowel at a constant f0. */
export function synthVowel(formants: number[], f0: number, durS = 0.5, fs = FS): Float64Array {
  return synthUtterance([{ durS, formants }], () => f0, fs);
}

/** French oral vowels, rough adult values (F1, F2, F3) — test signals only, not targets. */
export const VOWELS = {
  i: [280, 2250, 2900],
  e: [370, 2100, 2700],
  E: [530, 1850, 2600],
  a: [750, 1400, 2500],
  o: [380, 800, 2400],
  u: [300, 750, 2300],
  y: [280, 1800, 2200],
} as const;
