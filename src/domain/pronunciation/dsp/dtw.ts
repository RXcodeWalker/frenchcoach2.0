/**
 * Banded dynamic time warping (pure). Aligns two feature sequences (MFCC
 * frames) with steps (1,0), (0,1), (1,1) inside a Sakoe–Chiba band around the
 * stretched diagonal, so one sentence said slowly lines up with the same
 * sentence said quickly. Never fed pitch: aligning on pitch would warp a
 * learner's melody into the native one and hide the difference.
 */

export interface DtwResult {
  /** Index pairs [a, b] from (0, 0) to (n-1, m-1). */
  path: Array<[number, number]>;
  /** Total distance divided by the path length. */
  meanStepCost: number;
  /**
   * `meanStepCost` over the mean distance between every pair of frames (sampled): how much better the path is than
   * chance. Near 1 = the path found nothing in common (a different utterance); well below 1 = the same content.
   */
  relativeCost: number;
}

function distance(x: Float64Array, y: Float64Array): number {
  let s = 0;
  for (let i = 0; i < x.length; i++) {
    const d = x[i] - y[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

export function dtw(a: readonly Float64Array[], b: readonly Float64Array[], bandFraction: number): DtwResult | null {
  const n = a.length;
  const m = b.length;
  if (n === 0 || m === 0) return null;
  const radius = Math.max(2, Math.ceil(bandFraction * Math.max(n, m)), Math.abs(n - m) + 1);
  const cost = new Float32Array(n * m).fill(Infinity);
  const inBand = (i: number, j: number) => Math.abs(j - (i * (m - 1)) / Math.max(1, n - 1)) <= radius;

  for (let i = 0; i < n; i++) {
    const centre = (i * (m - 1)) / Math.max(1, n - 1);
    const jLo = Math.max(0, Math.floor(centre - radius));
    const jHi = Math.min(m - 1, Math.ceil(centre + radius));
    for (let j = jLo; j <= jHi; j++) {
      const d = distance(a[i], b[j]);
      if (i === 0 && j === 0) {
        cost[0] = d;
        continue;
      }
      let best = Infinity;
      if (i > 0 && cost[(i - 1) * m + j] < best) best = cost[(i - 1) * m + j];
      if (j > 0 && cost[i * m + j - 1] < best) best = cost[i * m + j - 1];
      if (i > 0 && j > 0 && cost[(i - 1) * m + j - 1] < best) best = cost[(i - 1) * m + j - 1];
      cost[i * m + j] = best + d;
    }
  }
  if (!Number.isFinite(cost[n * m - 1])) return null;

  const path: Array<[number, number]> = [[n - 1, m - 1]];
  let i = n - 1;
  let j = m - 1;
  while (i > 0 || j > 0) {
    const diag = i > 0 && j > 0 && inBand(i - 1, j - 1) ? cost[(i - 1) * m + j - 1] : Infinity;
    const up = i > 0 && inBand(i - 1, j) ? cost[(i - 1) * m + j] : Infinity;
    const left = j > 0 && inBand(i, j - 1) ? cost[i * m + j - 1] : Infinity;
    if (i === 0) j--;
    else if (j === 0) i--;
    else if (diag <= up && diag <= left) {
      i--;
      j--;
    } else if (up <= left) i--;
    else j--;
    path.push([i, j]);
  }
  path.reverse();
  const meanStepCost = cost[n * m - 1] / path.length;
  // Chance level: the mean distance over a grid of frame pairs (every pair for short inputs).
  const step = Math.max(1, Math.floor(Math.sqrt((n * m) / 20_000)));
  let sum = 0;
  let pairs = 0;
  for (let i = 0; i < n; i += step) for (let j = 0; j < m; j += step) { sum += distance(a[i], b[j]); pairs++; }
  const chance = sum / Math.max(1, pairs);
  return { path, meanStepCost, relativeCost: chance > 0 ? meanStepCost / chance : 1 };
}
