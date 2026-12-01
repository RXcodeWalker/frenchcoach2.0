import { CULTURE_ARTICLES } from './articles';

export const CULTURE_HUB_PATH = '/culture';

export function culturePath(slug: string): string {
  return `${CULTURE_HUB_PATH}/${slug}`;
}

export const CULTURE_LEAF_PATHS: readonly string[] = CULTURE_ARTICLES.map((a) => culturePath(a.slug));
