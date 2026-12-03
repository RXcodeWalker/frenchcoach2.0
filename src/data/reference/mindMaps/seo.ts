import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { HUB_PATH, MIND_MAP_TOPICS, mindMapPath } from './topics';
import type { MindMapTopic } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const MIND_MAPS_HUB_CRUMB = { name: 'French Topic Mind Maps', path: HUB_PATH };

function buildTopicTitle(topic: MindMapTopic): string {
  const withSuffix = `${topic.title} — French Mind Map`;
  if (withSuffix.length <= 75) return withSuffix;
  const shortSuffix = `${topic.title} | French`;
  if (shortSuffix.length <= 75) return shortSuffix;
  return topic.title.slice(0, 75);
}

function buildTopicDescription(topic: MindMapTopic): string {
  const full = `${topic.title} (${topic.frTitle}, ${topic.level}): ${topic.summary} Click any node for French audio.`;
  if (full.length >= 80 && full.length <= 190) return full;

  const medium = `${topic.title} (${topic.level}): ${topic.summary}`;
  if (medium.length >= 80 && medium.length <= 190) return medium;

  if (medium.length < 80) {
    const padded = `${medium} Explore nouns, verbs, adjectives, and opinion starters with audio.`;
    return padded.length <= 190 ? padded : `${padded.slice(0, 187).trimEnd()}...`;
  }

  return `${medium.slice(0, 187).trimEnd()}...`;
}

export const MIND_MAPS_HUB_SEO: PageSeo = {
  title: `French Topic Mind Maps — ${MIND_MAP_TOPICS.length} Visual Vocabulary Guides (A1–B1)`,
  description: `Explore ${MIND_MAP_TOPICS.length} interactive French topic mind maps from A1 to B1 with colour-coded nouns, verbs, adjectives, opinion starters, and instant French audio.`,
  canonicalPath: HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, MIND_MAPS_HUB_CRUMB]),
    buildItemListSchema(MIND_MAP_TOPICS.map((t) => ({ name: t.title, path: mindMapPath(t.slug) }))),
  ],
};

export function buildMindMapTopicSeo(topic: MindMapTopic): PageSeo {
  const path = mindMapPath(topic.slug);
  const description = buildTopicDescription(topic);
  return {
    title: buildTopicTitle(topic),
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, MIND_MAPS_HUB_CRUMB, { name: topic.title, path }]),
      buildLearningResourceSchema({
        name: `${topic.title} (${topic.frTitle}) — French Mind Map`,
        description,
        path,
        teaches: `French vocabulary and speaking phrases for ${topic.title}`,
        learningResourceType: 'Interactive topic mind map and audio vocabulary guide',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function getSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  const map = new Map<string, PageSeo>();
  map.set(HUB_PATH, MIND_MAPS_HUB_SEO);
  for (const topic of MIND_MAP_TOPICS) {
    map.set(mindMapPath(topic.slug), buildMindMapTopicSeo(topic));
  }
  seoCache = map;
  return map;
}

/** Stable cached SEO entry for `/mind-maps` and every `/mind-maps/:topic` page. */
export function getSeoForPath(path: string): PageSeo | undefined {
  return getSeoMap().get(path);
}
