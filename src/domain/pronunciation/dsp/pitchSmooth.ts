/**
 * Turns YIN's per-frame candidates into one pitch line (pure):
 *  1. Viterbi over each voiced run — emission = aperiodicity, transition =
 *     a cost per semitone jumped — so a lone octave error loses to its
 *     neighbours.
 *  2. A short median filter in the semitone domain.
 *  3. Runs shorter than `minRunMs` are dropped (blips); unvoiced gaps up to
 *     `maxBridgeMs` are bridged (a consonant inside a phrase), longer gaps
 *     break the line — no pitch is invented through a pause.
 */

import { VOICE_DSP_CONFIG } from './config';
import type { PitchCandidate } from './pitch';

type SmoothConfig = typeof VOICE_DSP_CONFIG.smooth;

const semis = (a: number, b: number) => Math.abs(12 * Math.log2(a / b));

function viterbi(run: PitchCandidate[][], jumpCost: number, penalty: number): number[] {
  const n = run.length;
  const emit = (c: PitchCandidate, k: number) => c.aperiodicity + (k === 0 ? 0 : penalty);
  const cost: number[][] = [run[0].map(emit)];
  const back: number[][] = [run[0].map(() => -1)];
  for (let t = 1; t < n; t++) {
    const row: number[] = [];
    const brow: number[] = [];
    run[t].forEach((cand, j) => {
      let best = Infinity;
      let arg = 0;
      run[t - 1].forEach((prev, k) => {
        const c = cost[t - 1][k] + jumpCost * semis(cand.f0, prev.f0);
        if (c < best) {
          best = c;
          arg = k;
        }
      });
      row.push(best + emit(cand, j));
      brow.push(arg);
    });
    cost.push(row);
    back.push(brow);
  }
  let k = cost[n - 1].indexOf(Math.min(...cost[n - 1]));
  const out = new Array<number>(n);
  for (let t = n - 1; t >= 0; t--) {
    out[t] = run[t][k].f0;
    k = back[t][k];
  }
  return out;
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function smoothPitch(candidates: PitchCandidate[][], hopS: number, cfg: SmoothConfig = VOICE_DSP_CONFIG.smooth): Array<number | null> {
  const n = candidates.length;
  const out: Array<number | null> = new Array(n).fill(null);
  const minRun = Math.max(1, Math.round(cfg.minRunMs / 1000 / hopS));
  const maxBridge = Math.round(cfg.maxBridgeMs / 1000 / hopS);
  const half = cfg.medianFrames >> 1;

  let t = 0;
  while (t < n) {
    if (candidates[t].length === 0) {
      t++;
      continue;
    }
    let end = t;
    while (end < n && candidates[end].length > 0) end++;
    if (end - t >= minRun) {
      const path = viterbi(candidates.slice(t, end), cfg.jumpCostPerSemitone, cfg.nonPrimaryPenalty);
      const logs = path.map((f) => Math.log2(f));
      for (let i = 0; i < logs.length; i++) {
        const window = logs.slice(Math.max(0, i - half), Math.min(logs.length, i + half + 1));
        out[t + i] = 2 ** median(window);
      }
    }
    t = end;
  }

  // Bridge short gaps between two voiced frames (log-linear).
  let last = -1;
  for (let i = 0; i < n; i++) {
    if (out[i] === null) continue;
    const gap = i - last - 1;
    if (last >= 0 && gap > 0 && gap <= maxBridge) {
      const a = Math.log2(out[last] as number);
      const b = Math.log2(out[i] as number);
      for (let g = 1; g <= gap; g++) out[last + g] = 2 ** (a + ((b - a) * g) / (gap + 1));
    }
    last = i;
  }
  return out;
}
