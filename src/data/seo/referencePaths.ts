import type { PageSeo } from '../../config/seo';
import * as abbreviations from '../reference/abbreviations';
import * as conjugate from '../reference/conjugate';
import * as connectors from '../reference/connectors';
import * as culture from '../reference/culture';
import * as etiquette from '../reference/etiquette';
import * as falseFriends from '../reference/falseFriends';
import * as francophone from '../reference/francophone';
import * as grammar from '../reference/grammar';
import * as idioms from '../reference/idioms';
import * as listening from '../reference/listening';
import * as mindMaps from '../reference/mindMaps';
import * as prepositions from '../reference/prepositions';
import * as pronunciation from '../reference/pronunciation';
import * as reading from '../reference/reading';
import * as spelling from '../reference/spelling';
import * as tools from '../reference/tools';
import * as words from '../reference/words';

interface ReferenceAreaData {
  readonly HUB_PATH: string;
  readonly LEAF_PATHS: readonly string[];
  getSeoForPath(path: string): PageSeo | undefined;
}

/**
 * Parameterized Reference & Library areas (hub at `kind: 'public'`,
 * leaves at `kind: 'generated'` served by `<Route path=".../:slug" />`).
 */
const PARAMETERIZED_REFERENCE_AREAS: readonly ReferenceAreaData[] = [
  grammar,
  words,
  conjugate,
  idioms,
  culture,
  listening,
  reading,
  pronunciation,
  etiquette,
  francophone,
  abbreviations,
  falseFriends,
  prepositions,
  connectors,
  mindMaps,
  spelling,
];

/**
 * Standalone-route Reference & Library areas (hub and fixed sub-pages, each
 * with its own literal `<Route>` in `App.tsx` and `PublicRoutes.tsx`).
 */
const STANDALONE_REFERENCE_AREAS: readonly ReferenceAreaData[] = [tools];

const ALL_REFERENCE_AREAS: readonly ReferenceAreaData[] = [
  ...PARAMETERIZED_REFERENCE_AREAS,
  ...STANDALONE_REFERENCE_AREAS,
];

/** Literal public reference paths (all 9 hubs + standalone tool pages). */
export const REFERENCE_PUBLIC_PATHS: readonly string[] = [
  ...PARAMETERIZED_REFERENCE_AREAS.map((a) => a.HUB_PATH),
  ...STANDALONE_REFERENCE_AREAS.flatMap((a) => [a.HUB_PATH, ...a.LEAF_PATHS]),
];

/** Parameterized reference leaf paths (`kind: 'generated'`). */
export const REFERENCE_GENERATED_PATHS: readonly string[] =
  PARAMETERIZED_REFERENCE_AREAS.flatMap((a) => a.LEAF_PATHS);

/** Every indexable Reference & Library path (hubs + leaves). */
export const ALL_REFERENCE_PATHS: readonly string[] = [
  ...REFERENCE_PUBLIC_PATHS,
  ...REFERENCE_GENERATED_PATHS,
];

/** Resolves the stable SEO entry for any Reference & Library path. */
export function getReferenceSeo(path: string): PageSeo | undefined {
  for (const area of ALL_REFERENCE_AREAS) {
    const seo = area.getSeoForPath(path);
    if (seo) return seo;
  }
  return undefined;
}
