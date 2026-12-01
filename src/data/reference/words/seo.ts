import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { TOTAL_VOCAB_WORDS, VOCAB_TOPICS } from './catalog';
import { HUB_PATH, wordTopicPath } from './paths';
import type { VocabTopic } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const HUB_CRUMB = { name: 'Vocabulary Atlas', path: HUB_PATH };

export const WORDS_HUB_SEO: PageSeo = {
  title: 'French Vocabulary Atlas — 16 Core IGCSE Topics & Audio',
  description: `Explore ${TOTAL_VOCAB_WORDS} curated French words across ${VOCAB_TOPICS.length} everyday topics with gender badges, IPA, French audio, example sentences, and speaking questions.`,
  canonicalPath: HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB]),
    buildItemListSchema(VOCAB_TOPICS.map((t) => ({ name: t.title, path: wordTopicPath(t.slug) }))),
  ],
};

function clampDescription(text: string): string {
  if (text.length <= 185) return text;
  return `${text.slice(0, 182).trimEnd()}...`;
}

export function buildWordTopicSeo(topic: VocabTopic): PageSeo {
  const path = wordTopicPath(topic.slug);
  const title = `${topic.title} French Vocabulary (${topic.words.length} Words)`;
  const description = clampDescription(
    `${topic.words.length} curated French words for ${topic.title.toLowerCase()} (${topic.frTitle}) with gender, IPA, audio, example sentences, and speaking prompts.`,
  );

  return {
    title: title.length <= 75 ? title : `${topic.title} — French Vocabulary Atlas`,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB, { name: topic.title, path }]),
      buildLearningResourceSchema({
        name: `${topic.title} — French Vocabulary Atlas`,
        description,
        path,
        teaches: `French vocabulary for ${topic.title.toLowerCase()}`,
        learningResourceType: 'Vocabulary reference',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function buildSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  seoCache = new Map<string, PageSeo>();
  seoCache.set(HUB_PATH, WORDS_HUB_SEO);
  for (const topic of VOCAB_TOPICS) {
    seoCache.set(wordTopicPath(topic.slug), buildWordTopicSeo(topic));
  }
  return seoCache;
}

export function getSeoForPath(path: string): PageSeo | undefined {
  return buildSeoMap().get(path);
}
