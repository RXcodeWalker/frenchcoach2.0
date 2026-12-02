import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { GRAMMAR_POINTS, HUB_PATH, grammarPath } from './grammarPoints';
import type { GrammarPoint } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const GRAMMAR_HUB_CRUMB = { name: 'French Grammar Academy', path: HUB_PATH };

function buildGrammarTitle(point: GrammarPoint): string {
  const withSuffix = `${point.title} — French Grammar`;
  if (withSuffix.length <= 75) return withSuffix;
  const shortSuffix = `${point.title} | French`;
  if (shortSuffix.length <= 75) return shortSuffix;
  return point.title.slice(0, 75);
}

function buildGrammarDescription(point: GrammarPoint): string {
  const full = `${point.title} (${point.level}): ${point.summary} Includes audio examples, speaking drill, and mini-quiz.`;
  if (full.length >= 80 && full.length <= 190) return full;

  const medium = `${point.title} (${point.level}): ${point.summary}`;
  if (medium.length >= 80 && medium.length <= 190) return medium;

  if (medium.length < 80) {
    const padded = `${medium} Practise with French audio examples, a speaking drill, and an interactive quiz.`;
    return padded.length <= 190 ? padded : padded.slice(0, 187).trimEnd() + '...';
  }

  return medium.slice(0, 187).trimEnd() + '...';
}

export const GRAMMAR_HUB_SEO: PageSeo = {
  title: `French Grammar Academy — ${GRAMMAR_POINTS.length} Essential Guides (A1–B2)`,
  description: `Master ${GRAMMAR_POINTS.length} essential French grammar points from A1 to B2 with clear formulas, French audio examples, speaking drills, and interactive mini-quizzes.`,
  canonicalPath: HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GRAMMAR_HUB_CRUMB]),
    buildItemListSchema(GRAMMAR_POINTS.map((p) => ({ name: p.title, path: grammarPath(p.slug) }))),
  ],
};

export function buildGrammarPointSeo(point: GrammarPoint): PageSeo {
  const path = grammarPath(point.slug);
  const description = buildGrammarDescription(point);
  return {
    title: buildGrammarTitle(point),
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, GRAMMAR_HUB_CRUMB, { name: point.title, path }]),
      buildLearningResourceSchema({
        name: `${point.title} (${point.level} French grammar)`,
        description,
        path,
        teaches: `French grammar: ${point.title}`,
        learningResourceType: 'Grammar guide and practice drill',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function getSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  const map = new Map<string, PageSeo>();
  map.set(HUB_PATH, GRAMMAR_HUB_SEO);
  for (const point of GRAMMAR_POINTS) {
    map.set(grammarPath(point.slug), buildGrammarPointSeo(point));
  }
  seoCache = map;
  return map;
}

/** Stable cached SEO entry for `/grammar` and every `/grammar/:point` page. */
export function getSeoForPath(path: string): PageSeo | undefined {
  return getSeoMap().get(path);
}

export const getGrammarSeo = getSeoForPath;
