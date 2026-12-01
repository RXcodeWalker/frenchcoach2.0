/**
 * Pitch (f0) tracking with YIN (de Cheveigné & Kawahara 2002), pure. The
 * difference function is computed through an FFT cross-correlation, so a
 * whole sentence analyses in tens of milliseconds even on a slow phone.
 *
 * `analysePitchFrames` returns up to a few period candidates per frame;
 * `trackPitch` then picks one per frame with the octave-error pass in
 * `pitchSmooth.ts`. Numbers come from `VOICE_DSP_CONFIG.pitch` (UNVALIDATED).
 */

import { VOICE_DSP_CONFIG } from './config';
import { fft, nextPowerOfTwo } from './fft';
import { smoothPitch } from './pitchSmooth';

export interface PitchCandidate {
  f0: number;
  /** YIN's cumulative-mean-normalised difference at this period: 0 = perfectly periodic, ~1 = noise. */
  aperiodicity: number;
}

export interface PitchFrames {
  /** Seconds between frames. */
  hopS: number;
  /** Time of frame 0's centre, seconds from the start of the samples. */
  startS: number;
  /** Per frame: candidates, best first; empty when the frame is unvoiced or too quiet. */
  candidates: PitchCandidate[][];
}

export interface PitchTrack {
  hopS: number;
  startS: number;
  /** Per frame: f0 in Hz, or null when unvoiced. */
  f0: Array<number | null>;
}

type PitchConfig = typeof VOICE_DSP_CONFIG.pitch;

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))];
}

export function analysePitchFrames(samples: Float32Array | Float64Array, sampleRate: number, cfg: PitchConfig = VOICE_DSP_CONFIG.pitch): PitchFrames {
  const W = Math.round((cfg.windowMs * sampleRate) / 1000);
  const hop = Math.round((cfg.hopMs * sampleRate) / 1000);
  const tauMax = Math.floor(sampleRate / cfg.minHz);
  const tauMin = Math.max(2, Math.ceil(sampleRate / cfg.maxHz));
  const frameLen = W + tauMax + 2;
  const hopS = hop / sampleRate;
  const startS = (W + tauMax) / 2 / sampleRate;
  if (samples.length < frameLen) return { hopS, startS, candidates: [] };

  const frameCount = Math.floor((samples.length - frameLen) / hop) + 1;
  const N = nextPowerOfTwo(frameLen);
  const aRe = new Float64Array(N);
  const aIm = new Float64Array(N);
  const bRe = new Float64Array(N);
  const bIm = new Float64Array(N);
  const prefix = new Float64Array(frameLen + 1);
  const d = new Float64Array(tauMax + 2);
  const cmnd = new Float64Array(tauMax + 2);

  // Loudness gate from the whole clip, so a quiet breath between words is never voiced.
  const rms: number[] = [];
  for (let f = 0; f < frameCount; f++) {
    let s = 0;
    const o = f * hop;
    for (let j = 0; j < W; j++) s += samples[o + j] * samples[o + j];
    rms.push(Math.sqrt(s / W));
  }
  const gate = Math.max(cfg.absoluteFloorRms, cfg.relativeToLoudFrames * percentile(rms, 0.95));

  const candidates: PitchCandidate[][] = [];
  for (let f = 0; f < frameCount; f++) {
    if (rms[f] < gate) {
      candidates.push([]);
      continue;
    }
    const o = f * hop;
    aRe.fill(0); aIm.fill(0); bRe.fill(0); bIm.fill(0);
    prefix[0] = 0;
    for (let j = 0; j < frameLen; j++) {
      const v = samples[o + j];
      aRe[j] = v;
      prefix[j + 1] = prefix[j] + v * v;
      if (j < W) bRe[j] = v;
    }
    fft(aRe, aIm);
    fft(bRe, bIm);
    // conj(B) · A → cross-correlation r[τ] = Σ_j b[j]·a[j+τ].
    for (let k = 0; k < N; k++) {
      const r = bRe[k] * aRe[k] + bIm[k] * aIm[k];
      const i = bRe[k] * aIm[k] - bIm[k] * aRe[k];
      aRe[k] = r;
      aIm[k] = i;
    }
    fft(aRe, aIm, true);

    const e0 = prefix[W];
    let running = 0;
    cmnd[0] = 1;
    for (let tau = 1; tau <= tauMax + 1; tau++) {
      const et = prefix[tau + W] - prefix[tau];
      d[tau] = Math.max(0, e0 + et - 2 * aRe[tau]);
      running += d[tau];
      cmnd[tau] = running > 0 ? (d[tau] * tau) / running : 1;
    }

    const interp = (tau: number): PitchCandidate => {
      const a = cmnd[tau - 1];
      const b = cmnd[tau];
      const c = cmnd[tau + 1];
      const den = a - 2 * b + c;
      const shift = den > 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / den)) : 0;
      return { f0: sampleRate / (tau + shift), aperiodicity: Math.max(0, b - 0.25 * (a - c) * shift) };
    };

    // YIN's own pick: the first dip below the threshold (walked down to its minimum), else the deepest dip.
    let primary = -1;
    for (let tau = tauMin; tau <= tauMax; tau++) {
      if (cmnd[tau] < cfg.yinThreshold) {
        while (tau + 1 <= tauMax && cmnd[tau + 1] < cmnd[tau]) tau++;
        primary = tau;
        break;
      }
    }
    if (primary < 0) {
      let best = tauMin;
      for (let tau = tauMin + 1; tau <= tauMax; tau++) if (cmnd[tau] < cmnd[best]) best = tau;
      primary = best;
    }
    if (cmnd[primary] > cfg.voicedMaxAperiodicity) {
      candidates.push([]);
      continue;
    }

    const frame: PitchCandidate[] = [interp(primary)];
    const others: number[] = [];
    for (let tau = tauMin; tau <= tauMax; tau++) {
      if (tau === primary) continue;
      if (cmnd[tau] < cfg.candidateMaxAperiodicity && cmnd[tau] <= cmnd[tau - 1] && cmnd[tau] < cmnd[tau + 1]) others.push(tau);
    }
    others.sort((x, y) => cmnd[x] - cmnd[y]);
    for (const tau of others.slice(0, cfg.maxCandidates - 1)) frame.push(interp(tau));
    candidates.push(frame);
  }

  return { hopS, startS, candidates };
}

/** f0 per 10 ms frame (null = unvoiced), octave errors corrected and smoothed. */
export function trackPitch(samples: Float32Array | Float64Array, sampleRate: number): PitchTrack {
  const frames = analysePitchFrames(samples, sampleRate);
  return { hopS: frames.hopS, startS: frames.startS, f0: smoothPitch(frames.candidates, frames.hopS) };
}
