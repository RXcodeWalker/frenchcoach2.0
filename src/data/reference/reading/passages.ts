import { READING_PASSAGES_A1 } from './passagesA1';
import { READING_PASSAGES_A2 } from './passagesA2';
import { READING_PASSAGES_B1 } from './passagesB1';
import { readingPath } from './paths';
import type { CefrLevel, ReadingPassage } from './types';

export const READING_PASSAGES: readonly ReadingPassage[] = [
  ...READING_PASSAGES_A1,
  ...READING_PASSAGES_A2,
  ...READING_PASSAGES_B1,
];

export const LEAF_PATHS: readonly string[] = READING_PASSAGES.map((p) => readingPath(p.slug));

const BY_SLUG = new Map<string, ReadingPassage>(READING_PASSAGES.map((p) => [p.slug, p]));

export function getReadingPassage(slug: string): ReadingPassage | undefined {
  return BY_SLUG.get(slug);
}

export function getPassagesByLevel(level: CefrLevel): readonly ReadingPassage[] {
  return READING_PASSAGES.filter((p) => p.level === level);
}
