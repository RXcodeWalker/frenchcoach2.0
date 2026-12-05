import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { HUB_PATH, SPELLING_RULES, spellingPath } from './rules';
import type { SpellingRule } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const SPELLING_HUB_CRUMB = {
  name: 'French Spelling, Accents & Silent-Letter Guide',
  path: HUB_PATH,
};

function buildRuleTitle(rule: SpellingRule): string {
  const withSuffix = `${rule.title} — French Spelling Guide`;
  if (withSuffix.length <= 75) return withSuffix;
  const shortSuffix = `${rule.title} | French Spelling`;
  if (shortSuffix.length <= 75) return shortSuffix;
  return rule.title.slice(0, 75);
}

function buildRuleDescription(rule: SpellingRule): string {
  const full = `${rule.title}: ${rule.summary} Includes IPA, French audio examples, common traps, and an interactive spelling drill.`;
  if (full.length >= 80 && full.length <= 190) return full;

  const medium = `${rule.title}: ${rule.summary}`;
  if (medium.length >= 80 && medium.length <= 190) return medium;

  if (medium.length < 80) {
    const padded = `${medium} Practise with IPA, French audio examples, and an interactive spelling drill.`;
    return padded.length <= 190 ? padded : padded.slice(0, 187).trimEnd() + '...';
  }

  return medium.slice(0, 187).trimEnd() + '...';
}

export const SPELLING_HUB_SEO: PageSeo = {
  title: `French Spelling, Accents & Silent-Letter Guide (${SPELLING_RULES.length} Rules)`,
  description: `Master ${SPELLING_RULES.length} essential French spelling rules: accents (é, è, ê, ç), silent final letters, homophones (a/à, ou/où, son/sont), and audio examples.`,
  canonicalPath: HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, SPELLING_HUB_CRUMB]),
    buildItemListSchema(SPELLING_RULES.map((r) => ({ name: r.title, path: spellingPath(r.slug) }))),
  ],
};

export function buildSpellingRuleSeo(rule: SpellingRule): PageSeo {
  const path = spellingPath(rule.slug);
  const description = buildRuleDescription(rule);
  return {
    title: buildRuleTitle(rule),
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, SPELLING_HUB_CRUMB, { name: rule.title, path }]),
      buildLearningResourceSchema({
        name: `${rule.title} (French orthography guide)`,
        description,
        path,
        teaches: `French spelling: ${rule.title}`,
        learningResourceType: 'Spelling guide and interactive drill',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function getSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  const map = new Map<string, PageSeo>();
  map.set(HUB_PATH, SPELLING_HUB_SEO);
  for (const rule of SPELLING_RULES) {
    map.set(spellingPath(rule.slug), buildSpellingRuleSeo(rule));
  }
  seoCache = map;
  return map;
}

/** Stable cached SEO entry for `/spelling` and every `/spelling/:rule` page. */
export function getSeoForPath(path: string): PageSeo | undefined {
  return getSeoMap().get(path);
}
