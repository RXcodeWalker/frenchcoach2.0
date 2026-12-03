import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { PREPOSITION_PATTERNS } from './patterns';
import type { PrepositionPattern } from './types';

export const HUB_PATH = '/prepositions' as const;

export function prepositionPath(slug: string): string {
  return `${HUB_PATH}/${slug}`;
}

const HOME_CRUMB = { name: 'Home', path: '/' };
const PREPOSITIONS_HUB_CRUMB = {
  name: 'French Prepositions & Verb-Case Atlas',
  path: HUB_PATH,
};

function buildPatternTitle(pattern: PrepositionPattern): string {
  const withPrepositions = `${pattern.title} — French Prepositions`;
  if (withPrepositions.length <= 75) return withPrepositions;

  const withFrench = `${pattern.title} — French`;
  if (withFrench.length <= 75) return withFrench;

  const noParens = `${pattern.title.split('(')[0].trim()} — French Prepositions`;
  if (noParens.length <= 75) return noParens;

  const beforeColon = `${pattern.title.split(':')[0].trim()} — French Prepositions`;
  if (beforeColon.length <= 75) return beforeColon;

  return pattern.title.slice(0, 75).trimEnd();
}

function buildPatternDescription(pattern: PrepositionPattern): string {
  const full = `${pattern.title} (${pattern.level}): ${pattern.summary} Includes spatial diagrams, French audio, and an interactive drill.`;
  if (full.length >= 80 && full.length <= 190) return full;

  const medium = `${pattern.title} (${pattern.level}): ${pattern.summary}`;
  if (medium.length >= 80 && medium.length <= 190) return medium;

  if (medium.length < 80) {
    const padded = `${medium} Includes spatial SVG diagrams, French audio examples, and an interactive fill-in-the-blank drill.`;
    return padded.length <= 190 ? padded : padded.slice(0, 187).trimEnd() + '...';
  }

  return medium.slice(0, 187).trimEnd() + '...';
}

export const PREPOSITIONS_HUB_SEO: PageSeo = {
  title: `French Prepositions & Verb-Case Atlas — ${PREPOSITION_PATTERNS.length} Guides`,
  description: `Master ${PREPOSITION_PATTERNS.length} essential French preposition patterns and verb-case pairs with visual SVG diagrams, French audio examples, and interactive drills.`,
  canonicalPath: HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, PREPOSITIONS_HUB_CRUMB]),
    buildItemListSchema(
      PREPOSITION_PATTERNS.map((p) => ({
        name: p.title,
        path: prepositionPath(p.slug),
      })),
    ),
  ],
};

export function buildPrepositionPatternSeo(pattern: PrepositionPattern): PageSeo {
  const path = prepositionPath(pattern.slug);
  const description = buildPatternDescription(pattern);
  return {
    title: buildPatternTitle(pattern),
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([
        HOME_CRUMB,
        PREPOSITIONS_HUB_CRUMB,
        { name: pattern.title, path },
      ]),
      buildLearningResourceSchema({
        name: `${pattern.title} (${pattern.level} French prepositions)`,
        description,
        path,
        teaches: `French prepositions and verb-case usage: ${pattern.title}`,
        learningResourceType: 'Visual preposition guide and practice drill',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function getSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  const map = new Map<string, PageSeo>();
  map.set(HUB_PATH, PREPOSITIONS_HUB_SEO);
  for (const pattern of PREPOSITION_PATTERNS) {
    map.set(prepositionPath(pattern.slug), buildPrepositionPatternSeo(pattern));
  }
  seoCache = map;
  return map;
}

/** Stable cached SEO entry for `/prepositions` and every `/prepositions/:pattern` page. */
export function getSeoForPath(path: string): PageSeo | undefined {
  return getSeoMap().get(path);
}

export const getPrepositionsSeo = getSeoForPath;
