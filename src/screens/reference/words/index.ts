import { createElement, type ReactElement } from 'react';
import { getVocabTopic, HUB_PATH, WORDS_ROUTE_PATTERN } from '../../../data/reference/words';
import { WordsHub } from './WordsHub';
import { WordTopicRoute } from './WordTopicRoute';
import { WordTopicView } from './WordTopicView';

export const ROUTE_PATTERN = WORDS_ROUTE_PATTERN;
export const HubScreen = WordsHub;
export const LeafRouteScreen = WordTopicRoute;

export { WordsHub, WordTopicView, WordTopicRoute };

export function renderPath(path: string): ReactElement | undefined {
  if (path === HUB_PATH) return createElement(WordsHub);
  if (path.startsWith(`${HUB_PATH}/`)) {
    const slug = path.slice(`${HUB_PATH}/`.length);
    const topic = getVocabTopic(slug);
    if (topic) return createElement(WordTopicView, { slug: topic.slug });
  }
  return undefined;
}
