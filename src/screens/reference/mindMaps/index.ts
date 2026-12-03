import { createElement, type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import { HUB_PATH, MIND_MAP_TOPICS, mindMapPath } from '../../../data/reference/mindMaps';
import { MindMapTopicScreen } from './MindMapTopicScreen';
import { MindMapsHubScreen } from './MindMapsHubScreen';

export const ROUTE_PATTERN = '/mind-maps/:topic';

export const HubScreen = MindMapsHubScreen;

export function LeafRouteScreen() {
  const { topic = '' } = useParams();
  return createElement(MindMapTopicScreen, { slug: topic });
}

/**
 * Router-free element resolver for build-time prerendering and tests.
 */
export function renderPath(path: string): ReactElement | undefined {
  if (path === HUB_PATH) return createElement(MindMapsHubScreen);
  const match = MIND_MAP_TOPICS.find((t) => mindMapPath(t.slug) === path);
  if (match) return createElement(MindMapTopicScreen, { slug: match.slug });
  return undefined;
}
