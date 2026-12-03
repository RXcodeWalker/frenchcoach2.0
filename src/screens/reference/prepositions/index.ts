import { createElement, type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import {
  HUB_PATH,
  PREPOSITION_PATTERNS,
  prepositionPath,
} from '../../../data/reference/prepositions';
import { PrepositionsHubScreen } from './PrepositionsHubScreen';
import { PrepositionPatternScreen } from './PrepositionPatternScreen';

export const ROUTE_PATTERN = '/prepositions/:pattern';

export const HubScreen = PrepositionsHubScreen;

export function LeafRouteScreen() {
  const { pattern = '' } = useParams();
  return createElement(PrepositionPatternScreen, { slug: pattern });
}

/**
 * Router-free element resolver for build-time prerendering and tests.
 */
export function renderPath(path: string): ReactElement | undefined {
  if (path === HUB_PATH) return createElement(PrepositionsHubScreen);
  const match = PREPOSITION_PATTERNS.find((p) => prepositionPath(p.slug) === path);
  if (match) return createElement(PrepositionPatternScreen, { slug: match.slug });
  return undefined;
}
