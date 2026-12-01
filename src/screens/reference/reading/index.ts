import { createElement, type ReactElement } from 'react';
import {
  READING_HUB_PATH,
  READING_PASSAGES,
  readingPath,
} from '../../../data/reference/reading';
import { ReadingHub } from './ReadingHub';
import { ReadingPassageView } from './ReadingPassageView';
import { ReadingRoute } from './ReadingRoute';

export const ROUTE_PATTERN = `${READING_HUB_PATH}/:slug`;

export {
  ReadingHub,
  ReadingHub as HubScreen,
  ReadingPassageView,
  ReadingRoute,
  ReadingRoute as LeafRouteScreen,
};

export function renderPath(path: string): ReactElement | undefined {
  if (path === READING_HUB_PATH) return createElement(ReadingHub);
  const passage = READING_PASSAGES.find((p) => readingPath(p.slug) === path);
  if (passage) return createElement(ReadingPassageView, { slug: passage.slug });
  return undefined;
}
