import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { FALSE_FRIEND_PAIRS, HUB_PATH, falseFriendPath } from './pairs';
import type { FalseFriendPair } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const HUB_CRUMB = { name: 'French False Friends & Confusables Lab', path: HUB_PATH };

function buildPairTitle(pair: FalseFriendPair): string {
  const withSuffix = `${pair.title} — French False Friends`;
  if (withSuffix.length <= 75) return withSuffix;
  const shortSuffix = `${pair.title} | French`;
  if (shortSuffix.length <= 75) return shortSuffix;
  return pair.title.slice(0, 75);
}

function buildPairDescription(pair: FalseFriendPair): string {
  const full = `${pair.title} (${pair.level}): ${pair.summary} Includes pronunciation, audio examples, and a Spot the Trap quiz.`;
  if (full.length >= 80 && full.length <= 190) return full;

  const medium = `${pair.title} (${pair.level}): ${pair.summary}`;
  if (medium.length >= 80 && medium.length <= 190) return medium;

  if (medium.length < 80) {
    const padded = `${medium} Compare meanings, listen to French audio examples, and test yourself with a Spot the Trap quiz.`;
    return padded.length <= 190 ? padded : padded.slice(0, 187).trimEnd() + '...';
  }

  return medium.slice(0, 187).trimEnd() + '...';
}

export const FALSE_FRIENDS_HUB_SEO: PageSeo = {
  title: `French False Friends & Confusables Lab — ${FALSE_FRIEND_PAIRS.length} Essential Pairs`,
  description: `Avoid the ${FALSE_FRIEND_PAIRS.length} most common French faux amis and confusable word pairs with side-by-side comparisons, French audio examples, and Spot the Trap quizzes.`,
  canonicalPath: HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB]),
    buildItemListSchema(FALSE_FRIEND_PAIRS.map((p) => ({ name: p.title, path: falseFriendPath(p.slug) }))),
  ],
};

export function buildFalseFriendPairSeo(pair: FalseFriendPair): PageSeo {
  const path = falseFriendPath(pair.slug);
  const description = buildPairDescription(pair);
  return {
    title: buildPairTitle(pair),
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB, { name: pair.title, path }]),
      buildLearningResourceSchema({
        name: `${pair.title} (${pair.level} French ${pair.kind === 'false-friend' ? 'false friend' : 'confusable'})`,
        description,
        path,
        teaches: `French vocabulary distinction: ${pair.title}`,
        learningResourceType: 'Vocabulary comparison and interactive quiz',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function getSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  const map = new Map<string, PageSeo>();
  map.set(HUB_PATH, FALSE_FRIENDS_HUB_SEO);
  for (const pair of FALSE_FRIEND_PAIRS) {
    map.set(falseFriendPath(pair.slug), buildFalseFriendPairSeo(pair));
  }
  seoCache = map;
  return map;
}

/** Stable cached SEO entry for `/false-friends` and every `/false-friends/:pair` page. */
export function getSeoForPath(path: string): PageSeo | undefined {
  return getSeoMap().get(path);
}
