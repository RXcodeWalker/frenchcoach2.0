import { createElement, type ReactElement } from 'react';
import {
  CONJUGATE_HUB_PATH,
  LEAF_PATHS,
  conjugateVerbPath,
  getVerbBySlug,
} from '../../../data/reference/conjugate';
import { ConjugateHub } from './ConjugateHub';
import { ConjugateRoute, ConjugateVerbView } from './ConjugateVerbView';

export const ROUTE_PATTERN = '/conjugate/:verb';
export const HubScreen = ConjugateHub;
export const LeafRouteScreen = ConjugateRoute;

export { ConjugateHub, ConjugateRoute, ConjugateVerbView };

/**
 * Router-free SSR element resolver for CONJUGATE_HUB_PATH and LEAF_PATHS.
 */
export function renderPath(path: string): ReactElement | undefined {
  if (path === CONJUGATE_HUB_PATH) return createElement(ConjugateHub);
  if (!LEAF_PATHS.includes(path)) return undefined;
  const slug = path.slice(`${CONJUGATE_HUB_PATH}/`.length);
  const verb = getVerbBySlug(slug);
  if (!verb || conjugateVerbPath(verb.slug) !== path) return undefined;
  return createElement(ConjugateVerbView, { slug: verb.slug });
}
