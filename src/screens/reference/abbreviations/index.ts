import { createElement, type ReactElement } from 'react';
import {
  ABBREVIATIONS_HUB_PATH,
  ABBREVIATION_ENTRIES,
  abbreviationPath,
} from '../../../data/reference/abbreviations';
import { AbbreviationDetailView } from './AbbreviationDetailView';
import { AbbreviationsHub } from './AbbreviationsHub';

export { AbbreviationDetailView } from './AbbreviationDetailView';
export { AbbreviationRoute, AbbreviationRoute as LeafRouteScreen } from './AbbreviationRoute';
export { AbbreviationsHub, AbbreviationsHub as HubScreen } from './AbbreviationsHub';

export const ROUTE_PATTERN = `${ABBREVIATIONS_HUB_PATH}/:term`;

export function renderPath(path: string): ReactElement | undefined {
  if (path === ABBREVIATIONS_HUB_PATH) return createElement(AbbreviationsHub);
  const entry = ABBREVIATION_ENTRIES.find((e) => abbreviationPath(e.slug) === path);
  if (entry) return createElement(AbbreviationDetailView, { slug: entry.slug });
  return undefined;
}
