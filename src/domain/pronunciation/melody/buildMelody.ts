/**
 * Melody Mirror (docs/plans/melody-mirror-and-vowel-pilot.md §1.2, §1.4;
 * ADR 0018), pure. Both voices go through the same analysis, so the tracker's
 * own biases are shared rather than compared:
 *
 *  1. `analyseVoice`: where the speech is (`trimSilence`), the pitch line
 *     (YIN), and MFCC frames for alignment.
 *  2. Each pitch line becomes semitones from that speaker's own median, so
 *     Henri's low male voice and a teenager's voice share one chart without
 *     flattening anyone's range.
 *  3. The learner's take is placed on the native clock by aligning MFCCs —
 *     what was said — with banded DTW; never by pitch, which would warp the
 *     learner's melody into the native one. An untrusted alignment falls back
 *     to an even stretch of the speech span, and says so.
 *
 * Output is points and neutral flags only (`types.ts`). This module is the
 * entry point the feature loads lazily (`features/pronunciation/melody/loadMelody.ts`).
 */

import { trimSilence } from '../../examPronunciation/trim';
import { VOICE_DSP_CONFIG } from '../dsp/config';
import { dtw } from '../dsp/dtw';
import { mfcc, type MfccFrames } from '../dsp/mfcc';
import { trackPitch, type PitchTrack } from '../dsp/pitch';
import type { MelodyPoint, MelodyView } from './types';

export type { MelodyPoint, MelodyView } from './types';

export interface VoiceAnalysis {
  pitch: PitchTrack;
  mfcc: MfccFrames;
  /** First to last speech, seconds; null when no speech was found. */
  speech: { startS: number; endS: number } | null;
}

/** Analyses 16 kHz mono samples (`normalizeToWav16kMono`'s output). */
export function analyseVoice(samples: Float32Array, sampleRate: number = VOICE_DSP_CONFIG.sampleRate): VoiceAnalysis {
  const trimmed = trimSilence(samples, sampleRate);
  const speech = trimmed.hasSpeech && trimmed.speechSpanS > 0
    ? { startS: trimmed.leadingSilenceS, endS: trimmed.leadingSilenceS + trimmed.speechSpanS }
    : null;
  return { pitch: trackPitch(samples, sampleRate), mfcc: mfcc(samples, sampleRate), speech };
}

const frameTime = (track: { startS: number; hopS: number }, k: number) => track.startS + k * track.hopS;

/** Indices of the frames whose centre lies inside [startS, endS]. */
function framesIn(track: { startS: number; hopS: number }, count: number, startS: number, endS: number): [number, number] {
  const lo = Math.max(0, Math.ceil((startS - track.startS) / track.hopS));
  const hi = Math.min(count - 1, Math.floor((endS - track.startS) / track.hopS));
  return [lo, hi];
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

interface Contour {
  /** Per frame in the speech span: semitones from the median, or null. */
  frames: Array<{ tS: number; st: number | null }>;
  voicedRatio: number;
}

function contour(v: VoiceAnalysis): Contour | null {
  if (!v.speech) return null;
  const [lo, hi] = framesIn(v.pitch, v.pitch.f0.length, v.speech.startS, v.speech.endS);
  if (hi < lo) return null;
  const voiced: number[] = [];
  for (let k = lo; k <= hi; k++) if (v.pitch.f0[k] !== null) voiced.push(v.pitch.f0[k] as number);
  if (voiced.length === 0) return { frames: [], voicedRatio: 0 };
  const ref = median(voiced);
  const range = VOICE_DSP_CONFIG.melody.rangeSemitones;
  const frames: Contour['frames'] = [];
  for (let k = lo; k <= hi; k++) {
    const f = v.pitch.f0[k];
    const st = f === null ? null : Math.max(-range, Math.min(range, 12 * Math.log2(f / ref)));
    frames.push({ tS: frameTime(v.pitch, k), st });
  }
  return { frames, voicedRatio: voiced.length / (hi - lo + 1) };
}

/** Splits a contour into lines wherever the voice stops, placing each frame at `xOf(tS)`. */
function lines(c: Contour, xOf: (tS: number) => number): MelodyPoint[][] {
  const out: MelodyPoint[][] = [];
  let current: MelodyPoint[] = [];
  for (const fr of c.frames) {
    if (fr.st === null) {
      if (current.length > 1) out.push(current);
      current = [];
      continue;
    }
    current.push({ x: Math.max(0, Math.min(1, xOf(fr.tS))), y: fr.st });
  }
  if (current.length > 1) out.push(current);
  return out;
}

const span = (s: { startS: number; endS: number }) => Math.max(1e-6, s.endS - s.startS);

/** The native line alone (before the learner has recorded). */
export function nativeMelody(native: VoiceAnalysis): MelodyView | null {
  const c = contour(native);
  if (!c || !native.speech || c.frames.length === 0) return null;
  const s = native.speech;
  return { native: lines(c, (t) => (t - s.startS) / span(s)), learner: [], alignment: 'none', learnerVoice: 'none' };
}

/**
 * Maps a learner time to a native-span fraction through the DTW path over the
 * two speech spans' MFCC frames; null when the alignment isn't trusted.
 */
function dtwMapper(learner: VoiceAnalysis, native: VoiceAnalysis): ((tS: number) => number) | null {
  const ls = learner.speech!;
  const ns = native.speech!;
  const [la, lb] = framesIn(learner.mfcc, learner.mfcc.frames.length, ls.startS, ls.endS);
  const [na, nb] = framesIn(native.mfcc, native.mfcc.frames.length, ns.startS, ns.endS);
  if (lb - la < 2 || nb - na < 2) return null;
  const result = dtw(learner.mfcc.frames.slice(la, lb + 1), native.mfcc.frames.slice(na, nb + 1), VOICE_DSP_CONFIG.align.bandFraction);
  if (!result || result.relativeCost > VOICE_DSP_CONFIG.align.maxRelativeCost) return null;

  // For each learner frame: the mean native frame it was matched with.
  const sum = new Float64Array(lb - la + 1);
  const count = new Float64Array(lb - la + 1);
  for (const [i, j] of result.path) {
    sum[i] += j;
    count[i] += 1;
  }
  const mapped = Array.from(sum, (s, i) => s / count[i]);
  return (tS: number) => {
    const pos = (tS - learner.mfcc.startS) / learner.mfcc.hopS - la;
    const i0 = Math.max(0, Math.min(mapped.length - 1, Math.floor(pos)));
    const i1 = Math.min(mapped.length - 1, i0 + 1);
    const frac = Math.max(0, Math.min(1, pos - i0));
    const j = mapped[i0] + (mapped[i1] - mapped[i0]) * frac;
    const nt = native.mfcc.startS + (na + j) * native.mfcc.hopS;
    return (nt - ns.startS) / span(ns);
  };
}

/** Both lines on the native clock. */
export function buildMelody(learner: VoiceAnalysis, native: VoiceAnalysis): MelodyView | null {
  const base = nativeMelody(native);
  if (!base) return null;
  const c = contour(learner);
  if (!c || !learner.speech || c.voicedRatio < VOICE_DSP_CONFIG.melody.minVoicedRatio) {
    return { ...base, learnerVoice: 'unclear' };
  }
  const mapper = dtwMapper(learner, native);
  const ls = learner.speech;
  const xOf = mapper ?? ((t: number) => (t - ls.startS) / span(ls));
  return { ...base, learner: lines(c, xOf), alignment: mapper ? 'matched' : 'rough', learnerVoice: 'clear' };
}
