import { createElement, type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import { GRAMMAR_POINTS, HUB_PATH, grammarPath } from '../../../data/reference/grammar';
import { GrammarHubScreen } from './GrammarHubScreen';
import { GrammarPointScreen } from './GrammarPointScreen';

export const ROUTE_PATTERN = '/grammar/:point';

export const HubScreen = GrammarHubScreen;

export function LeafRouteScreen() {
  const { point = '' } = useParams();
  return createElement(GrammarPointScreen, { slug: point });
}

/**
 * Router-free element resolver for build-time prerendering and tests.
 */
export function renderPath(path: string): ReactElement | undefined {
  if (path === HUB_PATH) return createElement(GrammarHubScreen);
  const match = GRAMMAR_POINTS.find((p) => grammarPath(p.slug) === path);
  if (match) return createElement(GrammarPointScreen, { slug: match.slug });
  return undefined;
}
