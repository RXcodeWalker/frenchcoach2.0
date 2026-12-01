import { createElement, type ReactElement } from 'react';
import {
  LISTENING_HUB_PATH,
  LISTENING_TRACKS,
  listeningPath,
} from '../../../data/reference/listening';
import { ListeningHub } from './ListeningHub';
import { ListeningTrackView } from './ListeningTrackView';
import { ListeningRoute } from './ListeningRoute';

export const ROUTE_PATTERN = `${LISTENING_HUB_PATH}/:slug`;

export {
  ListeningHub,
  ListeningHub as HubScreen,
  ListeningTrackView,
  ListeningRoute,
  ListeningRoute as LeafRouteScreen,
};

export function renderPath(path: string): ReactElement | undefined {
  if (path === LISTENING_HUB_PATH) return createElement(ListeningHub);
  const track = LISTENING_TRACKS.find((t) => listeningPath(t.slug) === path);
  if (track) return createElement(ListeningTrackView, { slug: track.slug });
  return undefined;
}
