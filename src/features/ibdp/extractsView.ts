/**
 * Screen-only helpers for the HL extract library (the library itself is the per-account `extractStore`, not AppState; kept out of startup):
 * the wording of what is wrong with a paste, who is offered in preparation, and whether a library can start an oral.
 */
import {
  ADVISED_WORDS, MAX_TEXT_CHARS, MAX_WORDS, MAX_WORKS, MIN_WORDS, cleanExtractText, wordCount,
  type IbdpExtract, type IbdpExtractLibrary, type IbdpWork,
} from './extracts';

/** Why this text cannot be saved, in words for the learner; `null` when it can. */
export function extractTextProblem(text: string): string | null {
  const t = cleanExtractText(text);
  const n = wordCount(t);
  if (n < MIN_WORDS) return `Too short: ${n} words. Paste at least ${MIN_WORDS} (about ${ADVISED_WORDS} is best).`;
  if (n > MAX_WORDS) return `Too long: ${n} words. The most this practice takes is ${MAX_WORDS} (about ${ADVISED_WORDS} is best).`;
  if (t.length > MAX_TEXT_CHARS) return `Too long: ${t.length} characters. The most this practice takes is ${MAX_TEXT_CHARS.toLocaleString('en-GB')}.`;
  return null;
}

export const extractsOf = (lib: IbdpExtractLibrary, workId: string): IbdpExtract[] => lib.extracts.filter((e) => e.workId === workId);

/** Ready to start an oral: two works, each with at least one extract. */
export const isLibraryReady = (lib: IbdpExtractLibrary | null): boolean =>
  !!lib && lib.works.length === MAX_WORKS && lib.works.every((w) => lib.extracts.some((e) => e.workId === w.id));

/** What the oral works from: an extract with its work's title and author. */
export interface OralExtractChoice { id: string; workId: string; label: string; title: string; author: string; text: string }

/** Preparation: ONE extract from each of the two works, picked at random, shown in random order. */
export function pickTwoExtracts(lib: IbdpExtractLibrary, rng: () => number = Math.random): [OralExtractChoice, OralExtractChoice] {
  if (!isLibraryReady(lib)) throw new Error('The library needs two works with at least one extract each');
  const at = <T,>(xs: readonly T[]): T => xs[Math.min(xs.length - 1, Math.floor(rng() * xs.length))];
  const pick = (w: IbdpWork): OralExtractChoice => {
    const e = at(extractsOf(lib, w.id));
    return { id: e.id, workId: w.id, label: e.label, title: w.title, author: w.author, text: e.text };
  };
  const [a, b] = lib.works.map(pick);
  return rng() < 0.5 ? [a, b] : [b, a];
}
