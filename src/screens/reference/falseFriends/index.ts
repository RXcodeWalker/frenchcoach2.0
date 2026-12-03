import { createElement, type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import { FALSE_FRIEND_PAIRS, HUB_PATH, falseFriendPath } from '../../../data/reference/falseFriends';
import { FalseFriendPairScreen } from './FalseFriendPairScreen';
import { FalseFriendsHubScreen } from './FalseFriendsHubScreen';

export const ROUTE_PATTERN = '/false-friends/:pair';

export const HubScreen = FalseFriendsHubScreen;

export function LeafRouteScreen() {
  const { pair = '' } = useParams();
  return createElement(FalseFriendPairScreen, { slug: pair });
}

/**
 * Router-free element resolver for build-time prerendering and tests.
 */
export function renderPath(path: string): ReactElement | undefined {
  if (path === HUB_PATH) return createElement(FalseFriendsHubScreen);
  const match = FALSE_FRIEND_PAIRS.find((p) => falseFriendPath(p.slug) === path);
  if (match) return createElement(FalseFriendPairScreen, { slug: match.slug });
  return undefined;
}
