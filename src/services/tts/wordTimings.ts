/**
 * wordTimings.ts — when each word of a recorded line is spoken (Shadow-along,
 * docs/plans/shadow-along.md §3). Pure: no DOM, no `import.meta.env`, so the
 * alignment script (`scripts/tts/alignVoices.ts`) and the app share it.
 *
 * A line's timings are a small JSON file stored next to its MP3 in the public
 * `tts-audio` bucket, at the MP3's path with `.json` for `.mp3`. The key scheme
 * in `voiceKey.ts` (and its Python port) is untouched: this module only derives
 * the sidecar's path from the MP3's.
 *
 * The file has one `[startMs, endMs]` per whitespace-delimited word of
 * `normalizeSpokenText(text)` — the same split the screen uses for the words it
 * shows — measured on the MP3 learners hear (media time, so a slower
 * `playbackRate` needs no maths).
 */
import { normalizeSpokenText } from './voiceKey';

export const WORD_TIMINGS_VERSION = 1;

export interface WordTimings {
  v: typeof WORD_TIMINGS_VERSION;
  /** Which aligner (and version) produced it; a newer one re-aligns the line. */
  by: string;
  /** Number of words. */
  n: number;
  /** Length of the audio, ms. */
  dur: number;
  /** `[startMs, endMs]` per word, in order, start ≤ end, starts non-decreasing. */
  w: Array<[number, number]>;
}

/** A timing may overrun the audio's length by this much (encoder padding, rounding). */
export const DURATION_SLACK_MS = 100;
/** After the last word's end plus this, nothing is "current" any more. */
export const TRAILING_HOLD_MS = 150;
/**
 * Added to the playback position before looking a word up (ms). Starts at 0:
 * MP3 priming and output latency are small next to the ~100 ms budget, and the
 * value is tuned on a real phone, not guessed.
 */
export const HIGHLIGHT_LEAD_MS = 0;

/** The words a line is shown and timed as: whitespace-delimited, after the key's normalisation. */
export function timedWords(text: string): string[] {
  const normal = normalizeSpokenText(text);
  return normal === '' ? [] : normal.split(' ');
}

/** The sidecar path for an MP3 object path (`<v>/<voice>/<hash>.mp3` → `….json`). */
export function timingsPathFor(mp3Path: string): string {
  if (!/\.mp3$/.test(mp3Path)) throw new Error(`timingsPathFor: not an .mp3 path: ${mp3Path}`);
  return mp3Path.replace(/\.mp3$/, '.json');
}

/** The sidecar URL for an MP3 URL. */
export function timingsUrlFor(mp3Url: string): string {
  return mp3Url.replace(/\.mp3(\?.*)?$/, '.json$1');
}

/**
 * A valid `WordTimings`, or `null` for anything else (wrong version, wrong
 * count, out of order, longer than its audio): the caller falls back to
 * showing the sentence without a moving highlight. `expectedWords` is the
 * number of words the screen shows.
 */
export function parseWordTimings(raw: unknown, expectedWords?: number): WordTimings | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (o.v !== WORD_TIMINGS_VERSION) return null;
  if (typeof o.by !== 'string' || !Number.isInteger(o.n) || !Number.isFinite(o.dur) || !Array.isArray(o.w)) return null;
  const n = o.n as number;
  const dur = o.dur as number;
  const w = o.w as unknown[];
  if (n < 1 || w.length !== n || dur <= 0) return null;
  if (expectedWords !== undefined && n !== expectedWords) return null;
  const out: Array<[number, number]> = [];
  let prevStart = 0;
  for (const pair of w) {
    if (!Array.isArray(pair) || pair.length !== 2) return null;
    const [s, e] = pair as [unknown, unknown];
    if (typeof s !== 'number' || typeof e !== 'number' || !Number.isFinite(s) || !Number.isFinite(e)) return null;
    if (s < 0 || e < s || s < prevStart) return null;
    prevStart = s;
    out.push([s, e]);
  }
  if (out[n - 1][1] > dur + DURATION_SLACK_MS) return null;
  return { v: WORD_TIMINGS_VERSION, by: o.by, n, dur, w: out };
}

/**
 * The index of the word being spoken at `ms` of the recording: the last word
 * that has started (it stays current through the pause before the next one),
 * `-1` before the first word and once the last word has finished.
 */
export function activeWordAt(timings: WordTimings, ms: number): number {
  const { w } = timings;
  if (!(ms >= w[0][0])) return -1;
  if (ms > w[w.length - 1][1] + TRAILING_HOLD_MS) return -1;
  let lo = 0;
  let hi = w.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (w[mid][0] <= ms) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
