import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { READING_HUB_PATH, readingPath } from './paths';
import { READING_PASSAGES } from './passages';
import type { ReadingPassage } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const HUB_CRUMB = { name: 'Reading Room', path: READING_HUB_PATH };

export const READING_HUB_SEO: PageSeo = {
  title: 'French Reading Room — Graded A1–B1 Stories & Articles',
  description:
    'Read 15 graded French stories and cultural articles from A1 to B1 with instant tap-a-word dictionary look-up, read-aloud audio, and comprehension questions.',
  canonicalPath: READING_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB]),
    buildItemListSchema(READING_PASSAGES.map((p) => ({ name: p.title, path: readingPath(p.slug) }))),
  ],
};

export function buildReadingPassageSeo(passage: ReadingPassage): PageSeo {
  const path = readingPath(passage.slug);
  const title = `${passage.title} (${passage.level}) — French Reading`;
  const rawDesc = `${passage.level} French ${passage.category.toLowerCase()}: ${passage.summary} Includes tap-a-word dictionary and read-aloud audio.`;
  const description = rawDesc.length > 190 ? `${rawDesc.slice(0, 187)}...` : rawDesc;
  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB, { name: passage.title, path }]),
      buildLearningResourceSchema({
        name: `${passage.title}: ${passage.level} French reader`,
        description,
        path,
        teaches: `French reading comprehension (${passage.level} — ${passage.topic})`,
        learningResourceType: 'Graded French reader',
      }),
    ],
  };
}

let cache: Map<string, PageSeo> | null = null;

function seoMap(): Map<string, PageSeo> {
  if (cache) return cache;
  cache = new Map<string, PageSeo>();
  cache.set(READING_HUB_PATH, READING_HUB_SEO);
  for (const passage of READING_PASSAGES) {
    cache.set(readingPath(passage.slug), buildReadingPassageSeo(passage));
  }
  return cache;
}

export function getSeoForPath(path: string): PageSeo | undefined {
  return seoMap().get(path);
}
