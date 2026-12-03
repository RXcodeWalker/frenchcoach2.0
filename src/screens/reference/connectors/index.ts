import { createElement, type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import {
  CONNECTOR_CATEGORIES,
  HUB_PATH,
  connectorCategoryPath,
} from '../../../data/reference/connectors';
import { ConnectorCategoryScreen } from './ConnectorCategoryScreen';
import { ConnectorsHubScreen } from './ConnectorsHubScreen';

export const ROUTE_PATTERN = '/connectors/:category';

export const HubScreen = ConnectorsHubScreen;

export function LeafRouteScreen() {
  const { category = '' } = useParams();
  return createElement(ConnectorCategoryScreen, { slug: category });
}

/**
 * Router-free element resolver for build-time prerendering and tests.
 */
export function renderPath(path: string): ReactElement | undefined {
  if (path === HUB_PATH) return createElement(ConnectorsHubScreen);
  const match = CONNECTOR_CATEGORIES.find((c) => connectorCategoryPath(c.slug) === path);
  if (match) return createElement(ConnectorCategoryScreen, { slug: match.slug });
  return undefined;
}
