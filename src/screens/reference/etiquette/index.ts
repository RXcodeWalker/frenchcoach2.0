import { createElement, type ReactElement } from 'react';
import { ETIQUETTE_HUB_PATH, ETIQUETTE_SITUATIONS, etiquettePath } from '../../../data/reference/etiquette';
import { EtiquetteHub } from './EtiquetteHub';
import { EtiquettePageView } from './EtiquettePageView';

export { EtiquetteHub, EtiquetteHub as HubScreen } from './EtiquetteHub';
export { EtiquettePageView } from './EtiquettePageView';
export { EtiquetteRoute, EtiquetteRoute as LeafRouteScreen } from './EtiquetteRoute';
export { TuVousDecisionTree } from './TuVousDecisionTree';

export const ROUTE_PATTERN = `${ETIQUETTE_HUB_PATH}/:slug`;

export function renderPath(path: string): ReactElement | undefined {
  if (path === ETIQUETTE_HUB_PATH) return createElement(EtiquetteHub);
  const situation = ETIQUETTE_SITUATIONS.find((s) => etiquettePath(s.slug) === path);
  if (situation) return createElement(EtiquettePageView, { slug: situation.slug });
  return undefined;
}
