import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { ALL_VERBS } from './verbs';
import { CONJUGATE_HUB_PATH, conjugateVerbPath } from './paths';
import type { VerbEntry } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const HUB_CRUMB = { name: 'French Conjugator', path: CONJUGATE_HUB_PATH };

export const CONJUGATE_HUB_SEO: PageSeo = {
  title: `French Verb Conjugator — ${ALL_VERBS.length} Essential Verbs & Audio`,
  description: `Full French conjugation tables with audio playback, highlighted irregular stems, example sentences, and quick drills for ${ALL_VERBS.length} essential verbs.`,
  canonicalPath: CONJUGATE_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB]),
    buildItemListSchema(
      ALL_VERBS.map((verb) => ({
        name: `${verb.infinitive} (${verb.english})`,
        path: conjugateVerbPath(verb.slug),
      })),
    ),
  ],
};

function shortGloss(english: string): string {
  return english.split(/[,(]/)[0].trim();
}

export function buildConjugateVerbSeo(verb: VerbEntry): PageSeo {
  const path = conjugateVerbPath(verb.slug);
  const gloss = shortGloss(verb.english);
  const title = `${verb.infinitive} (${gloss}) — French Conjugation`;
  const description = `Conjugate ${verb.infinitive} (${verb.english}) across 7 French tenses with audio playback, highlighted stems, example sentences, and a quick quiz.`;

  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([
        HOME_CRUMB,
        HUB_CRUMB,
        { name: verb.infinitive, path },
      ]),
      buildLearningResourceSchema({
        name: `${verb.infinitive} — French Verb Conjugation`,
        description,
        path,
        teaches: `French conjugation of ${verb.infinitive} (${verb.english})`,
        learningResourceType: 'Conjugation reference',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function buildCache(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  seoCache = new Map<string, PageSeo>();
  seoCache.set(CONJUGATE_HUB_PATH, CONJUGATE_HUB_SEO);
  for (const verb of ALL_VERBS) {
    seoCache.set(conjugateVerbPath(verb.slug), buildConjugateVerbSeo(verb));
  }
  return seoCache;
}

export function getSeoForPath(path: string): PageSeo | undefined {
  return buildCache().get(path);
}
