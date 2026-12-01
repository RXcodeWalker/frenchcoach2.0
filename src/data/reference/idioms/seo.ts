import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { IDIOM_ENTRIES, getIdiomEntry } from './entries';
import { IDIOMS_HUB_PATH, idiomPath } from './paths';
import { IDIOM_REGISTER_LABEL, type IdiomEntry } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const IDIOMS_CRUMB = { name: 'French Idioms, Slang & Verlan', path: IDIOMS_HUB_PATH };

function fitDescription(primary: string, fallbackTail: string): string {
  if (primary.length >= 80 && primary.length <= 190) return primary;
  if (primary.length < 80) {
    const extended = `${primary} ${fallbackTail}`;
    return extended.length <= 190 ? extended : `${extended.slice(0, 187).trimEnd()}...`;
  }
  return `${primary.slice(0, 187).trimEnd()}...`;
}

export const IDIOMS_HUB_SEO: PageSeo = {
  title: 'French Idioms, Slang & Verlan Gallery | French Coach',
  description: `Explore ${IDIOM_ENTRIES.length} French idioms, everyday slang, and verlan words with literal meanings, origin stories, custom illustrations, and audio dialogues.`,
  canonicalPath: IDIOMS_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, IDIOMS_CRUMB]),
    buildItemListSchema(IDIOM_ENTRIES.map((e) => ({ name: e.expression, path: idiomPath(e.slug) }))),
  ],
};

export function buildIdiomSeo(entry: IdiomEntry): PageSeo {
  const path = idiomPath(entry.slug);
  const registerLabel = IDIOM_REGISTER_LABEL[entry.register];
  const rawTitle = `${entry.expression}: Meaning & Origin | French Coach`;
  const title = rawTitle.length <= 75 ? rawTitle : `${entry.expression} — ${registerLabel} | French Coach`;
  const rawDescription = `${entry.expression} (${registerLabel}): literally "${entry.literal}", meaning "${entry.meaning}". Origin story, usage notes, and audio dialogue.`;
  const description = fitDescription(
    rawDescription,
    'Learn how native French speakers use it in everyday conversation.',
  );
  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, IDIOMS_CRUMB, { name: entry.expression, path }]),
      buildLearningResourceSchema({
        name: `${entry.expression} — ${registerLabel}`,
        description,
        path,
        teaches: `French ${entry.register}: ${entry.expression}`,
        learningResourceType: 'Idiom guide',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function idiomSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  seoCache = new Map<string, PageSeo>();
  seoCache.set(IDIOMS_HUB_PATH, IDIOMS_HUB_SEO);
  for (const entry of IDIOM_ENTRIES) {
    seoCache.set(idiomPath(entry.slug), buildIdiomSeo(entry));
  }
  return seoCache;
}

export function getIdiomsSeo(path: string): PageSeo | undefined {
  return idiomSeoMap().get(path);
}

export function getIdiomSeoBySlug(slug: string): PageSeo | undefined {
  const entry = getIdiomEntry(slug);
  return entry ? getIdiomsSeo(idiomPath(entry.slug)) : undefined;
}
