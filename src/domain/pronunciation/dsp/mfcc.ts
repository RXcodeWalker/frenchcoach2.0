/**
 * Mel-frequency cepstral coefficients (pure), for aligning a learner's take
 * with the native recording by what was *said*, never by pitch. c0 (loudness)
 * is dropped and cepstral mean normalisation removes the microphone/room
 * colour, so two speakers on two devices compare on phonetic shape.
 * Numbers come from `VOICE_DSP_CONFIG.mfcc` (UNVALIDATED).
 */

import { VOICE_DSP_CONFIG } from './config';
import { fft } from './fft';

type MfccConfig = typeof VOICE_DSP_CONFIG.mfcc;

export interface MfccFrames {
  hopS: number;
  /** Time of frame 0's centre, seconds from the start of the samples. */
  startS: number;
  frames: Float64Array[];
}

const hzToMel = (hz: number) => 2595 * Math.log10(1 + hz / 700);
const melToHz = (mel: number) => 700 * (10 ** (mel / 2595) - 1);

function melFilterbank(cfg: MfccConfig, sampleRate: number): Float64Array[] {
  const bins = cfg.fftSize / 2 + 1;
  const lo = hzToMel(cfg.minHz);
  const hi = hzToMel(Math.min(cfg.maxHz, sampleRate / 2));
  const edges = Array.from({ length: cfg.melBands + 2 }, (_, i) => (melToHz(lo + ((hi - lo) * i) / (cfg.melBands + 1)) * cfg.fftSize) / sampleRate);
  return Array.from({ length: cfg.melBands }, (_, b) => {
    const w = new Float64Array(bins);
    const [l, c, r] = [edges[b], edges[b + 1], edges[b + 2]];
    for (let k = 0; k < bins; k++) {
      if (k > l && k <= c) w[k] = (k - l) / (c - l);
      else if (k > c && k < r) w[k] = (r - k) / (r - c);
    }
    return w;
  });
}

export function mfcc(samples: Float32Array | Float64Array, sampleRate: number, cfg: MfccConfig = VOICE_DSP_CONFIG.mfcc): MfccFrames {
  const frameLen = Math.round((cfg.frameMs * sampleRate) / 1000);
  const hop = Math.round((cfg.hopMs * sampleRate) / 1000);
  const hopS = hop / sampleRate;
  const startS = frameLen / 2 / sampleRate;
  if (samples.length < frameLen) return { hopS, startS, frames: [] };

  const count = Math.floor((samples.length - frameLen) / hop) + 1;
  const bank = melFilterbank(cfg, sampleRate);
  const window = Float64Array.from({ length: frameLen }, (_, i) => 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (frameLen - 1)));
  const re = new Float64Array(cfg.fftSize);
  const im = new Float64Array(cfg.fftSize);
  const logMel = new Float64Array(cfg.melBands);
  const frames: Float64Array[] = [];

  for (let f = 0; f < count; f++) {
    const o = f * hop;
    re.fill(0);
    im.fill(0);
    for (let i = 0; i < frameLen && i < cfg.fftSize; i++) {
      const prev = o + i > 0 ? samples[o + i - 1] : 0;
      re[i] = (samples[o + i] - cfg.preEmphasis * prev) * window[i];
    }
    fft(re, im);
    for (let b = 0; b < cfg.melBands; b++) {
      let e = 0;
      const w = bank[b];
      for (let k = 0; k < w.length; k++) if (w[k] > 0) e += w[k] * (re[k] * re[k] + im[k] * im[k]);
      logMel[b] = Math.log(e + 1e-10);
    }
    // DCT-II, keeping c1..cN.
    const c = new Float64Array(cfg.coefficients);
    for (let n = 1; n <= cfg.coefficients; n++) {
      let s = 0;
      for (let b = 0; b < cfg.melBands; b++) s += logMel[b] * Math.cos((Math.PI * n * (b + 0.5)) / cfg.melBands);
      c[n - 1] = s;
    }
    frames.push(c);
  }

  // Cepstral mean normalisation.
  if (frames.length > 0) {
    const mean = new Float64Array(cfg.coefficients);
    for (const fr of frames) for (let i = 0; i < mean.length; i++) mean[i] += fr[i] / frames.length;
    for (const fr of frames) for (let i = 0; i < mean.length; i++) fr[i] -= mean[i];
  }
  return { hopS, startS, frames };
}
