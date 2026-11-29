/**
 * wordTimingsLoader.ts — fetches a recorded line's word timings (Shadow-along,
 * docs/plans/shadow-along.md §3). One GET of a public, cacheable file in the
 * `tts-audio` bucket, the same bucket the MP3 comes from: nothing of ours is
 * called, nothing is metered, and a line with no (or an invalid) file simply
 * has no moving highlight.
 *
 * Never throws. A missing or invalid file is remembered for the page's life;
 * a network error or timeout is not (the next open tries again).
 */
import { recordedLineUrl, recordedVoicesEnabled } from './recordedVoice';
import { parseWordTimings, timedWords, timingsUrlFor, type WordTimings } from './wordTimings';

export const WORD_TIMINGS_TIMEOUT_MS = 5000;

const cache = new Map<string, WordTimings | null>();

export async function loadWordTimings(text: string, fetchImpl: typeof fetch = globalThis.fetch): Promise<WordTimings | null> {
  const words = timedWords(text);
  if (words.length < 1 || !recordedVoicesEnabled()) return null;
  const cached = cache.get(text);
  if (cached !== undefined) return cached;
  let mp3Url: string | null;
  try {
    mp3Url = await recordedLineUrl(text);
  } catch {
    return null;
  }
  if (!mp3Url) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WORD_TIMINGS_TIMEOUT_MS);
  try {
    const res = await fetchImpl(timingsUrlFor(mp3Url), { signal: controller.signal });
    if (!res.ok) {
      // A 404 is the normal "no timings for this line"; anything else may pass.
      if (res.status === 404 || res.status === 400) cache.set(text, null);
      return null;
    }
    const parsed = parseWordTimings(await res.json().catch(() => null), words.length);
    cache.set(text, parsed);
    return parsed;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Test seam. */
export function resetWordTimingsForTests(): void {
  cache.clear();
}
