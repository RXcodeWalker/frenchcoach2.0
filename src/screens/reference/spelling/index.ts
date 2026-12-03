import { createElement, type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import { HUB_PATH, SPELLING_RULES, spellingPath } from '../../../data/reference/spelling';
import { SpellingHubScreen } from './SpellingHubScreen';
import { SpellingRuleScreen } from './SpellingRuleScreen';

export const ROUTE_PATTERN = '/spelling/:rule';

export const HubScreen = SpellingHubScreen;

export function LeafRouteScreen() {
  const { rule = '' } = useParams();
  return createElement(SpellingRuleScreen, { slug: rule });
}

/**
 * Router-free element resolver for build-time prerendering and tests.
 */
export function renderPath(path: string): ReactElement | undefined {
  if (path === HUB_PATH) return createElement(SpellingHubScreen);
  const match = SPELLING_RULES.find((r) => spellingPath(r.slug) === path);
  if (match) return createElement(SpellingRuleScreen, { slug: match.slug });
  return undefined;
}
