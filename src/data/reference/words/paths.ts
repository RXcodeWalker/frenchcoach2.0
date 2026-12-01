import { VOCAB_TOPICS } from './catalog';

export const HUB_PATH = '/words';
export const WORDS_HUB_PATH = HUB_PATH;
export const WORDS_ROUTE_PATTERN = '/words/:topic';

export function wordTopicPath(slug: string): string {
  return `${HUB_PATH}/${slug}`;
}

export const LEAF_PATHS: readonly string[] = VOCAB_TOPICS.map((topic) => wordTopicPath(topic.slug));
