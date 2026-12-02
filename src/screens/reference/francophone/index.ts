import { createElement, type ReactElement } from 'react';
import {
  FRANCOPHONE_HUB_PATH,
  FRANCOPHONE_REGIONS,
  francophonePath,
} from '../../../data/reference/francophone';
import { FrancophoneHub } from './FrancophoneHub';
import { FrancophonePageView } from './FrancophonePageView';

export { FrancophoneHub, FrancophoneHub as HubScreen } from './FrancophoneHub';
export { FrancophonePageView } from './FrancophonePageView';
export { FrancophoneRoute, FrancophoneRoute as LeafRouteScreen } from './FrancophoneRoute';

export const ROUTE_PATTERN = `${FRANCOPHONE_HUB_PATH}/:region`;

export function renderPath(path: string): ReactElement | undefined {
  if (path === FRANCOPHONE_HUB_PATH) return createElement(FrancophoneHub);
  const region = FRANCOPHONE_REGIONS.find((r) => francophonePath(r.slug) === path);
  if (region) return createElement(FrancophonePageView, { slug: region.slug });
  return undefined;
}
