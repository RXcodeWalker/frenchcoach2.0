import { CULTURE_ARTICLES_PART_1 } from './articlesPart1';
import { CULTURE_ARTICLES_PART_2 } from './articlesPart2';
import type { CultureArticle, CulturePillarId } from './types';

export const CULTURE_ARTICLES: readonly CultureArticle[] = [
  ...CULTURE_ARTICLES_PART_1,
  ...CULTURE_ARTICLES_PART_2,
];

const BY_SLUG = new Map<string, CultureArticle>(CULTURE_ARTICLES.map((a) => [a.slug, a]));

export function getCultureArticle(slug: string): CultureArticle | undefined {
  return BY_SLUG.get(slug);
}

export function getCultureArticlesByPillar(pillar: CulturePillarId): readonly CultureArticle[] {
  return CULTURE_ARTICLES.filter((a) => a.pillar === pillar);
}
