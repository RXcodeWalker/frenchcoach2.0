import type { SlotKind } from '../../data/answerBuilder';
import { spokenParts, type PlayState } from './engine';

/**
 * Which parts of the built answer the browser's captions picked up. Pure.
 *
 * This is not a pronunciation check and never a verdict: a recogniser drops
 * words, mishears and spells things its own way, so the match is deliberately
 * loose (accents and capitals ignored, a one-letter spelling slip allowed,
 * most of a part's words enough). The learner sees what was heard and which
 * parts it found; a part it did not find is "not picked up", never "wrong".
 */

/** Words too small or too common to show a part was said. */
const SMALL = new Set([
  'les', 'des', 'une', 'que', 'qui', 'pas', 'est', 'sur', 'dans', 'pour', 'avec', 'mon', 'ton', 'son', 'mes', 'tes', 'ses',
  'nos', 'vos', 'ils', 'elle', 'elles', 'nous', 'vous', 'par', 'aux', 'ces', 'cet', 'cette', 'ont', 'sont', 'ete', 'etre', 'moi', 'toi',
]);

/** Lower case, no accents, apostrophes and hyphens as spaces, only letters and digits left. */
export function foldTokens(text: string): string[] {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/[’'`´\-‐‑–—]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** The words of a part that are worth looking for. */
export function contentTokens(text: string): string[] {
  return foldTokens(text).filter(t => t.length > 2 && !SMALL.has(t));
}

/** Equal, or one letter apart for words of five letters or more (a recogniser's usual slip). */
function near(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  return long.slice(i + 1) === short.slice(i);
}

/** A part counts as picked up when at least this share of its words were heard. */
export const HEARD_SHARE = 0.6;

export interface PartHeard {
  slot: SlotKind;
  heard: boolean;
  /** 0 to 1: the share of this part's words found. */
  share: number;
}

export function partHeard(text: string, heardTokens: readonly string[]): { heard: boolean; share: number } {
  const need = contentTokens(text);
  if (need.length === 0) return { heard: true, share: 1 };
  const pool = [...heardTokens];
  let found = 0;
  for (const t of need) {
    const at = pool.findIndex(h => near(t, h));
    if (at >= 0) {
      found++;
      pool.splice(at, 1);
    }
  }
  const share = found / need.length;
  return { heard: share >= HEARD_SHARE, share };
}

export function partsHeard(state: PlayState, transcript: string): PartHeard[] {
  const tokens = foldTokens(transcript);
  return spokenParts(state).map(({ slot, text }) => ({ slot, ...partHeard(text, tokens) }));
}
