/**
 * Pronunciation Lab — "words we caught" (Shadow-along, docs/plans/shadow-along.md §6;
 * owner decision D1, ADR 0010). Pure.
 *
 * The browser's recogniser (`SpeechRecognition`, fr-FR) writes down what it
 * heard while the learner speaks along with a sentence. This module lines that
 * text up with the sentence's words and says which words were heard. It is
 * feedback, never a verdict:
 *
 *  - A word is `caught` or simply not lit yet. There is no "wrong", no state
 *    for a word that was heard differently, no count shown, no score.
 *  - It is generous on purpose: accents, case, punctuation, elision (`l'été`),
 *    hyphens, digits the recogniser writes for number words, silent endings
 *    (`parle`/`parlent`) and a few homophones all count as the same word, and a
 *    long word one letter off still counts. A recogniser mishears learners and
 *    accents; a hint that punished that would be unfair (ADR 0010 rule 5).
 *  - The alignment is monotone (in order), so a repeated word such as *le*
 *    never lights two places.
 *
 * Every number and list here is app policy, not a Cambridge figure:
 * `UNVALIDATED`. Changing any of them bumps `CAUGHT_VERSION`.
 */

export const CAUGHT_VERSION = 'caught-v1';

/** A word this long (both sides, in letters) may differ by one edit and still count as caught. UNVALIDATED. */
export const FUZZY_MIN_LETTERS = 5;
export const FUZZY_MAX_EDITS = 1;

/** Words that sound the same in French (folded: no accents). UNVALIDATED, deliberately short. */
const HOMOPHONE_GROUPS: readonly (readonly string[])[] = [
  ['et', 'est', 'es'],
  ['son', 'sont'],
  ['ce', 'se'],
  ['a', 'as'],
  ['mes', 'mais', 'met', 'mets'],
  ['peu', 'peut', 'peux'],
  ['vers', 'vert', 'verre', 'ver'],
  ['mer', 'mere', 'maire'],
  ['cent', 'sang', 'sans'],
  ['on', 'ont'],
  ['ou', 'ou'],
  ['quand', 'quant'],
];
const HOMOPHONE_ID = new Map<string, number>();
HOMOPHONE_GROUPS.forEach((group, id) => group.forEach((w) => HOMOPHONE_ID.set(w, id)));

/** The words a sentence is shown as: whitespace-delimited, same split as the recording's timings. */
export function sentenceWords(text: string): string[] {
  const normal = text.normalize('NFC').replace(/\s+/g, ' ').trim();
  return normal === '' ? [] : normal.split(' ');
}

/** Lower-case, no accents, œ/æ spelled out, letters and digits only. */
function fold(piece: string): string {
  return piece
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

const UNITS = ['zero', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const TENS = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];

/** 0–19 as folded words (`17` → dix, sept). */
function upToNineteen(n: number): string[] {
  return n < 17 ? [UNITS[n]] : ['dix', UNITS[n - 10]];
}

/** 0–99 as folded French words, one token per word (hyphens split). */
export function numberWords(n: number): string[] {
  if (n < 20) return upToNineteen(n);
  if (n < 70) {
    const tens = Math.floor(n / 10);
    const unit = n % 10;
    if (unit === 0) return [TENS[tens]];
    return unit === 1 ? [TENS[tens], 'et', 'un'] : [TENS[tens], UNITS[unit]];
  }
  if (n < 80) return n === 71 ? ['soixante', 'et', 'onze'] : ['soixante', ...upToNineteen(n - 60)];
  return n === 80 ? ['quatre', 'vingt'] : ['quatre', 'vingt', ...upToNineteen(n - 80)];
}

/**
 * The comparable pieces of one shown word or one chunk the recogniser wrote:
 * split at apostrophes and hyphens (so `l'été` and `l' été` agree), folded,
 * and a number written in digits spelled out in words.
 */
export function wordPieces(chunk: string): string[] {
  const out: string[] = [];
  for (const raw of chunk.replace(/[’'`´\-–—]/g, ' ').split(/\s+/)) {
    const piece = fold(raw);
    if (piece === '') continue;
    if (/^\d+$/.test(piece) && Number(piece) <= 99 && piece.length <= 2) out.push(...numberWords(Number(piece)));
    else out.push(piece);
  }
  return out;
}

/** Silent endings dropped, so parlent and parle (or petits and petit) compare equal. */
function soundKey(w: string): string {
  let k = w;
  if (k.length >= 6 && k.endsWith('ent')) k = k.slice(0, -2);
  if (k.length >= 4 && /[sx]$/.test(k)) k = k.slice(0, -1);
  return k;
}

function withinOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > FUZZY_MAX_EDITS) return false;
  // Levenshtein ≤ 1 without the full table.
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return true;
  const tailA = a.slice(i);
  const tailB = b.slice(i);
  if (a.length === b.length) return tailA.slice(1) === tailB.slice(1);
  return a.length > b.length ? tailA.slice(1) === tailB : tailB.slice(1) === tailA;
}

/** True when two folded pieces count as the same word. */
export function samePiece(a: string, b: string): boolean {
  if (a === b) return true;
  const ga = HOMOPHONE_ID.get(a);
  if (ga !== undefined && ga === HOMOPHONE_ID.get(b)) return true;
  if (soundKey(a) === soundKey(b)) return true;
  return a.length >= FUZZY_MIN_LETTERS && b.length >= FUZZY_MIN_LETTERS && withinOneEdit(a, b);
}

export interface CaughtResult {
  /** Per shown word (`sentenceWords`), in order: true when the recogniser heard it. */
  caught: boolean[];
  /** Words that have letters or digits (a lone « — » is not a word to catch). */
  total: number;
  caughtCount: number;
}

/**
 * Which words of `sentence` were heard in `heard` (the recogniser's text so
 * far, interim included). Order-preserving; safe to call on every update.
 */
export function caughtWords(sentence: string, heard: string): CaughtResult {
  const words = sentenceWords(sentence);
  const targets: Array<{ piece: string; word: number }> = [];
  const piecesOf: string[][] = words.map((w, i) => {
    const pieces = wordPieces(w);
    for (const piece of pieces) targets.push({ piece, word: i });
    return pieces;
  });
  const said = wordPieces(heard);

  const matched = new Set<number>(); // indexes into targets
  if (targets.length > 0 && said.length > 0) {
    const n = targets.length;
    const m = said.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = samePiece(targets[i].piece, said[j])
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (samePiece(targets[i].piece, said[j]) && dp[i][j] === dp[i + 1][j + 1] + 1) {
        matched.add(i);
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
      else j++;
    }
  }

  // A word is caught when each of its pieces of 2+ letters was matched (an
  // elision's lone « l » or « d » is not needed); a word of only short pieces needs them all.
  let cursor = 0;
  const caught = piecesOf.map((pieces) => {
    const idx = pieces.map((_, k) => cursor + k);
    cursor += pieces.length;
    if (pieces.length === 0) return false;
    const long = idx.filter((_, k) => pieces[k].length >= 2);
    const need = long.length > 0 ? long : idx;
    return need.every((t) => matched.has(t));
  });
  const total = piecesOf.filter((p) => p.length > 0).length;
  return { caught, total, caughtCount: caught.filter(Boolean).length };
}

/** Once a word has lit it stays lit for the take, even if the recogniser revises its text. */
export function mergeCaught(prev: readonly boolean[], next: readonly boolean[]): boolean[] {
  const len = Math.max(prev.length, next.length);
  return Array.from({ length: len }, (_, i) => Boolean(prev[i]) || Boolean(next[i]));
}
