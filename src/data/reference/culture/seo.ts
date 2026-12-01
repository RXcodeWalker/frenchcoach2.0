import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { CULTURE_ARTICLES, getCultureArticle } from './articles';
import { CULTURE_HUB_PATH, culturePath } from './paths';
import { getCulturePillar } from './pillars';
import type { CultureArticle } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const CULTURE_CRUMB = { name: 'French & Francophone Culture', path: CULTURE_HUB_PATH };

function fitDescription(primary: string, fallbackTail: string): string {
  if (primary.length >= 80 && primary.length <= 190) return primary;
  if (primary.length < 80) {
    const extended = `${primary} ${fallbackTail}`;
    return extended.length <= 190 ? extended : `${extended.slice(0, 187).trimEnd()}...`;
  }
  return `${primary.slice(0, 187).trimEnd()}...`;
}

export const CULTURE_HUB_SEO: PageSeo = {
  title: 'French & Francophone Culture Hub | French Coach',
  description: `Explore ${CULTURE_ARTICLES.length} guides across food, festivals, music & cinema, regions of France, the Francophone world, and French school life—with audio vocab and speaking prompts.`,
  canonicalPath: CULTURE_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, CULTURE_CRUMB]),
    buildItemListSchema(CULTURE_ARTICLES.map((a) => ({ name: a.title, path: culturePath(a.slug) }))),
  ],
};

export function buildCultureSeo(article: CultureArticle): PageSeo {
  const path = culturePath(article.slug);
  const pillar = getCulturePillar(article.pillar);
  const rawTitle = `${article.title} | French Culture | French Coach`;
  const title = rawTitle.length <= 75 ? rawTitle : `${article.title} | French Coach`;
  const description = fitDescription(
    article.summary,
    `Part of French Coach's ${pillar.title} guide with French audio vocabulary and speaking prompts.`,
  );

  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, CULTURE_CRUMB, { name: article.title, path }]),
      buildLearningResourceSchema({
        name: article.title,
        description,
        path,
        teaches: `${pillar.title}: ${article.title}`,
        learningResourceType: 'Cultural guide',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function cultureSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  seoCache = new Map<string, PageSeo>();
  seoCache.set(CULTURE_HUB_PATH, CULTURE_HUB_SEO);
  for (const article of CULTURE_ARTICLES) {
    seoCache.set(culturePath(article.slug), buildCultureSeo(article));
  }
  return seoCache;
}

export function getCultureSeo(path: string): PageSeo | undefined {
  return cultureSeoMap().get(path);
}

export function getCultureSeoBySlug(slug: string): PageSeo | undefined {
  const article = getCultureArticle(slug);
  return article ? getCultureSeo(culturePath(article.slug)) : undefined;
}
