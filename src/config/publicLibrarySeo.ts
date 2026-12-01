import type { PageSeo } from './seo';
import { IDIOM_PAGES } from '../data/seo/idioms';
import { CULTURE_PAGES } from '../data/seo/culture';
import type { CulturePage, IdiomPage } from '../data/seo/idiomCultureTypes';
import {
  CULTURE_HUB_PATH,
  IDIOMS_HUB_PATH,
  culturePath,
  idiomPath,
} from '../data/seo/pathConstants';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../utils/structuredData';

const HOME_CRUMB = { name: 'Home', path: '/' };
const IDIOMS_CRUMB = { name: 'French idioms', path: IDIOMS_HUB_PATH };
const CULTURE_CRUMB = { name: 'French culture', path: CULTURE_HUB_PATH };

export const IDIOMS_HUB_SEO: PageSeo = {
  title: 'French Idioms, Slang and Verlan — Illustrated Guide',
  description:
    'Fifteen illustrated French idioms with literal meanings, origin stories and example sentences — including a few slang and verlan entries marked not exam-safe.',
  canonicalPath: IDIOMS_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, { name: IDIOMS_CRUMB.name, path: IDIOMS_HUB_PATH }]),
    buildItemListSchema(IDIOM_PAGES.map((i) => ({ name: i.title, path: idiomPath(i.slug) }))),
  ],
};

export const CULTURE_HUB_SEO: PageSeo = {
  title: 'French Culture for Learners — Food, Music, School and More',
  description:
    'Six short guides to French food, festivals, music, regions, the francophone world and school life — written for GCSE and A-Level students who want cultural context.',
  canonicalPath: CULTURE_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, { name: CULTURE_CRUMB.name, path: CULTURE_HUB_PATH }]),
    buildItemListSchema(CULTURE_PAGES.map((c) => ({ name: c.title, path: culturePath(c.slug) }))),
  ],
};

export function buildIdiomSeo(idiom: IdiomPage): PageSeo {
  const path = idiomPath(idiom.slug);
  const description = `French idiom ${idiom.phraseFr}: what it means in English, where it comes from, and how to use it in a sentence.`;
  let title = `${idiom.title}: French idiom`;
  if (title.length > 75) title = `French idiom: ${idiom.phraseEn}`;
  if (title.length > 75) title = `${title.slice(0, 72).trimEnd()}…`;
  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, IDIOMS_CRUMB, { name: idiom.title, path }]),
      buildLearningResourceSchema({
        name: `${idiom.title}: French idiom`,
        description,
        path,
        teaches: `French idiom: ${idiom.phraseFr}`,
        learningResourceType: 'Reference',
        educationalLevel: 'Secondary school',
      }),
    ],
  };
}

export function buildCultureSeo(page: CulturePage): PageSeo {
  const path = culturePath(page.slug);
  const description =
    page.intro.length > 155 ? `${page.intro.slice(0, 152).trimEnd()}…` : page.intro;
  return {
    title: `${page.title} — French culture guide`,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, CULTURE_CRUMB, { name: page.title, path }]),
      buildLearningResourceSchema({
        name: page.title,
        description: page.intro,
        path,
        teaches: page.frTitle,
        learningResourceType: 'Guide',
        educationalLevel: 'Secondary school',
      }),
    ],
  };
}

let cache: Map<string, PageSeo> | null = null;

function publicLibrarySeo(): Map<string, PageSeo> {
  if (cache) return cache;
  cache = new Map<string, PageSeo>();
  cache.set(IDIOMS_HUB_PATH, IDIOMS_HUB_SEO);
  cache.set(CULTURE_HUB_PATH, CULTURE_HUB_SEO);
  for (const i of IDIOM_PAGES) cache.set(idiomPath(i.slug), buildIdiomSeo(i));
  for (const c of CULTURE_PAGES) cache.set(culturePath(c.slug), buildCultureSeo(c));
  return cache;
}

export function getPublicLibrarySeo(path: string): PageSeo | undefined {
  return publicLibrarySeo().get(path);
}