/**
 * Heuristic noun gender guess from spelling — not a dictionary (public gender tool).
 */

export type GenderGuess = 'masculine' | 'feminine' | 'unclear';

export interface GenderGuessResult {
  guess: GenderGuess;
  /** Short English note for the learner — never claims certainty. */
  reason: string;
}

const FEMININE_ENDINGS: readonly { suffix: string; note: string }[] = [
  { suffix: 'tion', note: 'Many nouns ending in -tion are feminine (la nation, la question).' },
  { suffix: 'sion', note: 'Many nouns ending in -sion are feminine (la télévision).' },
  { suffix: 'té', note: 'Many nouns ending in -té are feminine (la liberté, la vérité).' },
  { suffix: 'ure', note: 'Many nouns ending in -ure are feminine (la nature, la culture).' },
  { suffix: 'ance', note: 'Many nouns ending in -ance are feminine (la chance, la distance).' },
  { suffix: 'ence', note: 'Many nouns ending in -ence are feminine (la différence).' },
  { suffix: 'ette', note: 'Many nouns ending in -ette are feminine (la bicyclette).' },
  { suffix: 'ie', note: 'Many nouns ending in -ie are feminine (la vie, la série), with exceptions.' },
];

const MASCULINE_ENDINGS: readonly { suffix: string; note: string }[] = [
  { suffix: 'ment', note: 'Many nouns ending in -ment are masculine (le moment, le gouvernement).' },
  { suffix: 'isme', note: 'Many nouns ending in -isme are masculine (le tourisme).' },
  { suffix: 'age', note: 'Many nouns ending in -age are masculine (le voyage, le village), with exceptions.' },
  { suffix: 'oir', note: 'Many nouns ending in -oir are masculine (le miroir, le soir).' },
  { suffix: 'eur', note: 'Many nouns ending in -eur can be masculine (le professeur); some -eur nouns are feminine.' },
];

function normalizeNoun(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z'-]/g, '');
}

/** A spelling-based guess only — always treat as a hint, not a lookup. */
export function guessNounGender(raw: string): GenderGuessResult {
  const word = normalizeNoun(raw);
  if (!word || word.length < 2) {
    return { guess: 'unclear', reason: 'Enter a French noun to see a spelling-based hint.' };
  }

  for (const { suffix, note } of FEMININE_ENDINGS) {
    if (word.endsWith(suffix)) return { guess: 'feminine', reason: note };
  }
  for (const { suffix, note } of MASCULINE_ENDINGS) {
    if (word.endsWith(suffix)) return { guess: 'masculine', reason: note };
  }
  if (word.endsWith('e') && !word.endsWith('me') && !word.endsWith('ge')) {
    return {
      guess: 'feminine',
      reason: 'Many single nouns ending in -e are feminine (la table, la rue), but there are many exceptions (le problème, le musée).',
    };
  }
  if (/[bcdfghjklmnpqrstvwxz]$/i.test(word)) {
    return {
      guess: 'masculine',
      reason: 'Many nouns ending in a consonant sound are masculine (le sport, le tabac), with exceptions.',
    };
  }
  return {
    guess: 'unclear',
    reason: 'This ending does not match a common pattern — check a dictionary or learn the word with its article.',
  };
}