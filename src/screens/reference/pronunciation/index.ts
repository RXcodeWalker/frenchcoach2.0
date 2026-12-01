import { createElement, type ReactElement } from 'react';
import { useParams } from 'react-router-dom';
import {
  HUB_PATH,
  PHONEMES,
  pronunciationSoundPath,
} from '../../../data/reference/pronunciation';
import { PhonemePageView } from './PhonemePageView';
import { PronunciationHub } from './PronunciationHub';

export { EarCheck } from './EarCheck';
export { MouthDiagram } from './MouthDiagram';
export { PhonemePageView } from './PhonemePageView';
export { PronunciationHub } from './PronunciationHub';
export { SpeakButton } from './SpeakButton';

/** Parameterized route pattern for React Router (`App.tsx` & `PublicRoutes.tsx`). */
export const ROUTE_PATTERN = '/pronunciation/:sound';

/** Hub component for `/pronunciation`. */
export const HubScreen = PronunciationHub;

/** Parameterized leaf route wrapper reading `:sound` from React Router. */
export function LeafRouteScreen() {
  const { sound = '' } = useParams();
  return createElement(PhonemePageView, { slug: sound });
}

/**
 * Router-free SSR/prerender element resolver for `/pronunciation` and every `/pronunciation/:sound`.
 */
export function renderPath(path: string): ReactElement | undefined {
  if (path === HUB_PATH) return createElement(PronunciationHub);
  const match = PHONEMES.find((p) => pronunciationSoundPath(p.slug) === path);
  if (match) return createElement(PhonemePageView, { slug: match.slug });
  return undefined;
}
