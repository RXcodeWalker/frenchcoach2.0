export * from './types';
export {
  PREPOSITION_CATEGORIES,
  PREPOSITION_CATEGORY_BY_ID,
  PREPOSITION_PATTERNS,
  getPrepositionPatternBySlug,
  getPrepositionPatternsByCategory,
} from './patterns';
import { PREPOSITION_PATTERNS } from './patterns';
import { prepositionPath } from './seo';

export {
  HUB_PATH,
  PREPOSITIONS_HUB_SEO,
  buildPrepositionPatternSeo,
  getPrepositionsSeo,
  getSeoForPath,
  prepositionPath,
} from './seo';

export const LEAF_PATHS: readonly string[] = PREPOSITION_PATTERNS.map((p) =>
  prepositionPath(p.slug),
);
