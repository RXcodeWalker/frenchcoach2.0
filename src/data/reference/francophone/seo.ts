import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { FRANCOPHONE_HUB_PATH, francophonePath } from './paths';
import { FRANCOPHONE_REGIONS, getFrancophoneMacroArea, getFrancophoneRegion } from './regions';
import type { FrancophoneRegion } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const FRANCOPHONE_CRUMB = { name: 'Francophone Varieties', path: FRANCOPHONE_HUB_PATH };

function fitDescription(primary: string, fallbackTail: string): string {
  if (primary.length >= 80 && primary.length <= 190) return primary;
  if (primary.length < 80) {
    const extended = `${primary} ${fallbackTail}`;
    return extended.length <= 190 ? extended : `${extended.slice(0, 187).trimEnd()}...`;
  }
  return `${primary.slice(0, 187).trimEnd()}...`;
}

export const FRANCOPHONE_HUB_SEO: PageSeo = {
  title: 'Francophone Varieties & Regional French | French Coach',
  description: `Explore ${FRANCOPHONE_REGIONS.length} regional French varieties from Québec and Belgium to West Africa, the Maghreb, and the Caribbean—with audio comparisons and cultural notes.`,
  canonicalPath: FRANCOPHONE_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, FRANCOPHONE_CRUMB]),
    buildItemListSchema(FRANCOPHONE_REGIONS.map((r) => ({ name: r.name, path: francophonePath(r.slug) }))),
  ],
};

export function buildFrancophoneSeo(region: FrancophoneRegion): PageSeo {
  const path = francophonePath(region.slug);
  const macroArea = getFrancophoneMacroArea(region.macroArea);
  const rawTitle = `${region.name} | Francophone Varieties | French Coach`;
  const title = rawTitle.length <= 75 ? rawTitle : `${region.name} | French Coach`;
  const description = fitDescription(
    region.summary,
    `Part of French Coach's ${macroArea.label} Francophone guide with side-by-side vocabulary and audio.`,
  );

  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, FRANCOPHONE_CRUMB, { name: region.name, path }]),
      buildLearningResourceSchema({
        name: region.name,
        description,
        path,
        teaches: `${macroArea.label} French: ${region.name}`,
        learningResourceType: 'Linguistic and cultural guide',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function francophoneSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  seoCache = new Map<string, PageSeo>();
  seoCache.set(FRANCOPHONE_HUB_PATH, FRANCOPHONE_HUB_SEO);
  for (const region of FRANCOPHONE_REGIONS) {
    seoCache.set(francophonePath(region.slug), buildFrancophoneSeo(region));
  }
  return seoCache;
}

export function getFrancophoneSeo(path: string): PageSeo | undefined {
  return francophoneSeoMap().get(path);
}

export function getFrancophoneSeoBySlug(slug: string): PageSeo | undefined {
  const region = getFrancophoneRegion(slug);
  return region ? getFrancophoneSeo(francophonePath(region.slug)) : undefined;
}
