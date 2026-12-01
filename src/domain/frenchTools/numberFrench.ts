/**
 * Cardinal and ordinal numbers in French for the public number tool (pure, no I/O).
 * Words follow the 1990 spelling (compound numbers hyphenated). Uses the same
 * word lists as transcription/spokenNumbers.ts for consistency with the app.
 */

import { cardinalWords, ordinalWords } from '../transcription/spokenNumbers';

function joinWords(words: string[]): string {
  return words.join(' ');
}

/** A whole number 0-999,999 in French words, or an empty string when out of range. */
export function numberToFrenchWords(n: number): string {
  const words = cardinalWords(n);
  if (!words.length) return '';
  return joinWords(words);
}

/** An ordinal (1-999,999) in French; feminine uses -ième forms where applicable. */
export function ordinalToFrenchWords(n: number, feminine = false): string {
  const words = ordinalWords(n, feminine);
  if (!words.length) return '';
  return joinWords(words);
}

/** Parses a trimmed input: optional integer, or empty → null. */
export function parseIntegerInput(raw: string): number | null {
  const t = raw.trim().replace(/\s/g, '').replace(/,/g, '');
  if (!t) return null;
  if (!/^-?\d+$/.test(t)) return null;
  const n = Number(t);
  if (!Number.isSafeInteger(n)) return null;
  return n;
}