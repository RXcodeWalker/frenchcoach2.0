import { createElement, type ReactElement } from 'react';
import { CULTURE_ARTICLES, CULTURE_HUB_PATH, culturePath } from '../../../data/reference/culture';
import { CultureHub } from './CultureHub';
import { CulturePageView } from './CulturePageView';

export { CultureHub, CultureHub as HubScreen } from './CultureHub';
export { CulturePageView } from './CulturePageView';
export { CulturePillarIcon } from './CulturePillarIcon';
export { CultureRoute, CultureRoute as LeafRouteScreen } from './CultureRoute';

export const ROUTE_PATTERN = `${CULTURE_HUB_PATH}/:slug`;

export function renderPath(path: string): ReactElement | undefined {
  if (path === CULTURE_HUB_PATH) return createElement(CultureHub);
  const article = CULTURE_ARTICLES.find((a) => culturePath(a.slug) === path);
  if (article) return createElement(CulturePageView, { slug: article.slug });
  return undefined;
}
