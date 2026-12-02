import { IRREGULAR_VERBS } from './verbsIrregular';
import { IRREGULAR_VERBS_EXTRA } from './verbsIrregularExtra';
import { REGULAR_VERBS } from './verbsRegular';
import { REGULAR_VERBS_EXTRA } from './verbsRegularExtra';
import { STEM_AND_REFLEXIVE_VERBS } from './verbsStemReflexive';
import { STEM_AND_REFLEXIVE_VERBS_EXTRA } from './verbsStemReflexiveExtra';
import type { VerbCategory, VerbEntry } from './types';

export const ALL_VERBS: readonly VerbEntry[] = [
  ...IRREGULAR_VERBS,
  ...IRREGULAR_VERBS_EXTRA,
  ...STEM_AND_REFLEXIVE_VERBS,
  ...STEM_AND_REFLEXIVE_VERBS_EXTRA,
  ...REGULAR_VERBS,
  ...REGULAR_VERBS_EXTRA,
].sort((a, b) => a.frequencyRank - b.frequencyRank || a.infinitive.localeCompare(b.infinitive, 'fr'));

const VERB_BY_SLUG = new Map<string, VerbEntry>(
  ALL_VERBS.map((verb) => [verb.slug.toLowerCase(), verb]),
);

export function normalizeVerbQuery(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, "'");
}

export function getVerbBySlug(slugOrInfinitive: string): VerbEntry | undefined {
  const key = slugOrInfinitive.trim().toLowerCase();
  const direct = VERB_BY_SLUG.get(key);
  if (direct) return direct;

  const normalized = normalizeVerbQuery(slugOrInfinitive);
  return ALL_VERBS.find(
    (v) => v.slug === normalized || normalizeVerbQuery(v.infinitive) === normalized,
  );
}

export function getVerbsByCategory(category: VerbCategory): VerbEntry[] {
  return ALL_VERBS.filter((v) => v.category === category);
}
