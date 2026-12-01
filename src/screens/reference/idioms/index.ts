import { createElement, type ReactElement } from 'react';
import { IDIOM_ENTRIES, IDIOMS_HUB_PATH, idiomPath } from '../../../data/reference/idioms';
import { IdiomPageView } from './IdiomPageView';
import { IdiomsHub } from './IdiomsHub';

export { IdiomIllustration } from './IdiomIllustration';
export { IdiomPageView } from './IdiomPageView';
export { IdiomRoute, IdiomRoute as LeafRouteScreen } from './IdiomRoute';
export { IdiomsHub, IdiomsHub as HubScreen } from './IdiomsHub';

export const ROUTE_PATTERN = `${IDIOMS_HUB_PATH}/:slug`;

export function renderPath(path: string): ReactElement | undefined {
  if (path === IDIOMS_HUB_PATH) return createElement(IdiomsHub);
  const entry = IDIOM_ENTRIES.find((e) => idiomPath(e.slug) === path);
  if (entry) return createElement(IdiomPageView, { slug: entry.slug });
  return undefined;
}
