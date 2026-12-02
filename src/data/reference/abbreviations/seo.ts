import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { ABBREVIATION_ENTRIES, getAbbreviationEntry } from './entries';
import { ABBREVIATIONS_HUB_PATH, ABBREVIATION_LEAF_PATHS, abbreviationPath } from './paths';
import {
  ABBREVIATION_CATEGORY_SHORT,
  ABBREVIATION_REGISTER_LABEL,
  type AbbreviationEntry,
} from './types';

export const HUB_PATH = ABBREVIATIONS_HUB_PATH;
export const LEAF_PATHS = ABBREVIATION_LEAF_PATHS;

const HOME_CRUMB = { name: 'Home', path: '/' };
const ABBREVIATIONS_CRUMB = {
  name: 'French Acronyms, Texting & Spoken Shortcuts',
  path: ABBREVIATIONS_HUB_PATH,
};

function fitDescription(primary: string, fallbackTail: string): string {
  if (primary.length >= 80 && primary.length <= 190) return primary;
  if (primary.length < 80) {
    const extended = `${primary} ${fallbackTail}`;
    return extended.length <= 190 ? extended : `${extended.slice(0, 187).trimEnd()}...`;
  }
  return `${primary.slice(0, 187).trimEnd()}...`;
}

export const ABBREVIATIONS_HUB_SEO: PageSeo = {
  title: 'French Acronyms, Texting & Spoken Shortcuts | French Coach',
  description: `Decode ${ABBREVIATION_ENTRIES.length} essential French acronyms, texting abbreviations, and spoken clipped words with full forms, register guides, audio, and examples.`,
  canonicalPath: ABBREVIATIONS_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, ABBREVIATIONS_CRUMB]),
    buildItemListSchema(
      ABBREVIATION_ENTRIES.map((e) => ({
        name: `${e.shortForm} (${e.fullForm})`,
        path: abbreviationPath(e.slug),
      })),
    ),
  ],
};

export function getAbbreviationSeo(entry: AbbreviationEntry): PageSeo {
  const path = abbreviationPath(entry.slug);
  const categoryLabel = ABBREVIATION_CATEGORY_SHORT[entry.category];
  const registerLabel = ABBREVIATION_REGISTER_LABEL[entry.register];
  const rawTitle = `${entry.shortForm} (${entry.fullForm}) — French Shortcut | French Coach`;
  const title =
    rawTitle.length <= 75
      ? rawTitle
      : `${entry.shortForm}: Meaning & Usage | French Coach`;
  const rawDescription = `${entry.shortForm} stands for "${entry.fullForm}" (${entry.englishMeaning}). ${registerLabel} ${categoryLabel.toLowerCase()} with pronunciation, examples, and pitfalls.`;
  const description = fitDescription(
    rawDescription,
    'Hear both the shortcut and full French form aloud.',
  );

  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, ABBREVIATIONS_CRUMB, { name: entry.shortForm, path }]),
      buildLearningResourceSchema({
        name: `${entry.shortForm} — ${entry.fullForm}`,
        description,
        path,
        teaches: `French ${entry.category}: ${entry.shortForm} (${entry.fullForm})`,
        learningResourceType: 'Abbreviation guide',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function abbreviationSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  seoCache = new Map<string, PageSeo>();
  seoCache.set(ABBREVIATIONS_HUB_PATH, ABBREVIATIONS_HUB_SEO);
  for (const entry of ABBREVIATION_ENTRIES) {
    seoCache.set(abbreviationPath(entry.slug), getAbbreviationSeo(entry));
  }
  return seoCache;
}

export function getSeoForPath(path: string): PageSeo | undefined {
  return abbreviationSeoMap().get(path);
}

export function getAbbreviationSeoBySlug(slug: string): PageSeo | undefined {
  const entry = getAbbreviationEntry(slug);
  return entry ? getSeoForPath(abbreviationPath(entry.slug)) : undefined;
}
