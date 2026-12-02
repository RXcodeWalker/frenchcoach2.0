import { ACRONYM_ENTRIES } from './acronyms';
import { CLIPPED_WORD_ENTRIES } from './clippedWords';
import { TEXTING_SLANG_ENTRIES } from './textingSlang';
import type { AbbreviationCategory, AbbreviationEntry } from './types';

export const ABBREVIATION_ENTRIES: readonly AbbreviationEntry[] = [
  ...ACRONYM_ENTRIES,
  ...TEXTING_SLANG_ENTRIES,
  ...CLIPPED_WORD_ENTRIES,
];

const BY_SLUG = new Map<string, AbbreviationEntry>(
  ABBREVIATION_ENTRIES.map((entry) => [entry.slug, entry]),
);

export function getAbbreviationEntry(slug: string): AbbreviationEntry | undefined {
  return BY_SLUG.get(slug);
}

export function getAbbreviationsByCategory(
  category: AbbreviationCategory,
): readonly AbbreviationEntry[] {
  return ABBREVIATION_ENTRIES.filter((entry) => entry.category === category);
}
