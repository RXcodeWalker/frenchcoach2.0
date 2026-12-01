import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { PRONUNCIATION_HUB_PATH, pronunciationSoundPath } from './pathConstants';
import { PHONEMES } from './phonemes';
import type { PhonemeEntry } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const HUB_CRUMB = { name: 'French Pronunciation Encyclopedia', path: PRONUNCIATION_HUB_PATH };

export const PRONUNCIATION_HUB_SEO: PageSeo = {
  title: 'French Pronunciation Encyclopedia — IPA Sounds, Diagrams & Audio',
  description:
    'Complete guide to all 35 French IPA sounds: oral vowels, nasal vowels, semi-vowels, consonants, and liaison rules with mouth diagrams, minimal pairs, and audio.',
  canonicalPath: PRONUNCIATION_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB]),
    buildItemListSchema(
      PHONEMES.map((p) => ({
        name: `${p.ipa} (${p.keyWord.fr})`,
        path: pronunciationSoundPath(p.slug),
      })),
    ),
  ],
};

export function buildPhonemeSeo(entry: PhonemeEntry): PageSeo {
  const path = pronunciationSoundPath(entry.slug);
  const title = `${entry.title} | French Pronunciation`;
  const description = `How to pronounce French ${entry.ipa} as in "${entry.keyWord.fr}" (${entry.keyWord.en}): mouth diagram, spellings, learner traps, minimal pairs with audio, and ear check.`;

  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([
        HOME_CRUMB,
        HUB_CRUMB,
        { name: `${entry.ipa} (${entry.keyWord.fr})`, path },
      ]),
      buildLearningResourceSchema({
        name: `${entry.ipa} — ${entry.shortLabel}`,
        description,
        path,
        teaches: `French pronunciation of ${entry.ipa}`,
        learningResourceType: 'Pronunciation guide',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function getCache(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  seoCache = new Map<string, PageSeo>();
  seoCache.set(PRONUNCIATION_HUB_PATH, PRONUNCIATION_HUB_SEO);
  for (const phoneme of PHONEMES) {
    seoCache.set(pronunciationSoundPath(phoneme.slug), buildPhonemeSeo(phoneme));
  }
  return seoCache;
}

/** Stable cached SEO entry for `/pronunciation` and every `/pronunciation/:sound` page. */
export function getPronunciationSeo(path: string): PageSeo | undefined {
  return getCache().get(path);
}
