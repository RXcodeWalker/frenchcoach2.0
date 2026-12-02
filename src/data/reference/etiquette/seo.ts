import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { getEtiquetteCategory } from './categories';
import { ETIQUETTE_HUB_PATH, etiquettePath } from './paths';
import { ETIQUETTE_SITUATIONS, getEtiquetteSituation } from './situations';
import type { EtiquetteSituation } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const ETIQUETTE_CRUMB = { name: 'French Etiquette & Politeness', path: ETIQUETTE_HUB_PATH };

function fitDescription(primary: string, fallbackTail: string): string {
  if (primary.length >= 80 && primary.length <= 190) return primary;
  if (primary.length < 80) {
    const extended = `${primary} ${fallbackTail}`;
    return extended.length <= 190 ? extended : `${extended.slice(0, 187).trimEnd()}...`;
  }
  return `${primary.slice(0, 187).trimEnd()}...`;
}

export const ETIQUETTE_HUB_SEO: PageSeo = {
  title: 'French Etiquette & Politeness Guide | French Coach',
  description: `Master French etiquette across ${ETIQUETTE_SITUATIONS.length} real-life situations—from tu vs. vous and bonjour timing to bakeries, cafés, metro travel, host families, and formal emails.`,
  canonicalPath: ETIQUETTE_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, ETIQUETTE_CRUMB]),
    buildItemListSchema(ETIQUETTE_SITUATIONS.map((s) => ({ name: s.title, path: etiquettePath(s.slug) }))),
  ],
};

export function buildEtiquetteSeo(situation: EtiquetteSituation): PageSeo {
  const path = etiquettePath(situation.slug);
  const category = getEtiquetteCategory(situation.category);
  const rawTitle = `${situation.title} | French Etiquette | French Coach`;
  const title = rawTitle.length <= 75 ? rawTitle : `${situation.title} | French Coach`;
  const description = fitDescription(
    situation.summary,
    `Part of French Coach's ${category.title} guide with audio phrases, dialogues, and self-checks.`,
  );

  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, ETIQUETTE_CRUMB, { name: situation.title, path }]),
      buildLearningResourceSchema({
        name: situation.title,
        description,
        path,
        teaches: `${category.title}: ${situation.title}`,
        learningResourceType: 'Etiquette guide',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function etiquetteSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  seoCache = new Map<string, PageSeo>();
  seoCache.set(ETIQUETTE_HUB_PATH, ETIQUETTE_HUB_SEO);
  for (const situation of ETIQUETTE_SITUATIONS) {
    seoCache.set(etiquettePath(situation.slug), buildEtiquetteSeo(situation));
  }
  return seoCache;
}

export function getEtiquetteSeo(path: string): PageSeo | undefined {
  return etiquetteSeoMap().get(path);
}

export function getEtiquetteSeoBySlug(slug: string): PageSeo | undefined {
  const situation = getEtiquetteSituation(slug);
  return situation ? getEtiquetteSeo(etiquettePath(situation.slug)) : undefined;
}
