/**
 * Pronunciation Lab — sentence tokens (pure). Split out of `textFeatures.ts` so
 * `liaison.ts` can read the same tokens `soundFeatures` does without an import
 * cycle; `textFeatures` re-exports both names.
 */

import { normalizeWord } from '../../examPronunciation/fairness';

export interface SentenceToken {
  /** As written in the sentence, punctuation included. */
  text: string;
  /** Offsets in the (NFC) sentence. */
  start: number;
  end: number;
  /** `normalizeWord(text)`. */
  norm: string;
  /** Where `norm` begins inside `text` (leading punctuation skipped). */
  normOffset: number;
}

/** The sentence's words in order; tokens that are only punctuation (« — ?) are left out. */
export function tokenizeSentence(sentence: string): SentenceToken[] {
  const text = sentence.normalize('NFC');
  const tokens: SentenceToken[] = [];
  for (const match of text.matchAll(/\S+/g)) {
    const raw = match[0];
    const norm = normalizeWord(raw);
    if (!norm) continue;
    const lead = raw.search(/[\p{L}\p{N}]/u);
    tokens.push({ text: raw, start: match.index, end: match.index + raw.length, norm, normOffset: Math.max(0, lead) });
  }
  return tokens;
}
