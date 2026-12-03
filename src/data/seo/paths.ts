import { TOPIC_PAGES } from './topics';
import { ROLE_PLAY_EXAMPLES } from './rolePlays';
import {
  ANSWER_UPGRADES_PATH,
  CHEAT_SHEET_PATH,
  EXAMINER_SURVIVAL_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  PARENTS_TEACHERS_PATH,
  REVISION_PLAN_PATH,
  ROLEPLAY_HUB_PATH,
  SENTENCE_FRAMES_PATH,
  SPEAKING_TRAPS_PATH,
  TOPICS_HUB_PATH,
  WRITING_CROSSOVER_PATH,
  rolePlayPath,
  topicPath,
} from './pathConstants';

/**
 * URL layout of the public SEO pages (routes, sitemap and tests read it). The
 * bare constants live in `pathConstants.ts`; this module adds the lists built
 * from the content, so import from here only where those are needed.
 */
export * from './pathConstants';
export * from './referencePaths';

/** The hub pages and the guide pages: real `<Route>`s with literal paths. */
export const PUBLIC_CONTENT_HUB_PATHS: readonly string[] = [
  TOPICS_HUB_PATH,
  ROLEPLAY_HUB_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  ANSWER_UPGRADES_PATH,
  EXAMINER_SURVIVAL_PATH,
  CHEAT_SHEET_PATH,
  WRITING_CROSSOVER_PATH,
  SENTENCE_FRAMES_PATH,
  SPEAKING_TRAPS_PATH,
  REVISION_PLAN_PATH,
  PARENTS_TEACHERS_PATH,
];

/** One path per topic page and role-play example: served by a parameterised `<Route>`, prerendered individually. */
export const PUBLIC_CONTENT_PAGE_PATHS: readonly string[] = [
  ...TOPIC_PAGES.map((t) => topicPath(t.slug)),
  ...ROLE_PLAY_EXAMPLES.map((r) => rolePlayPath(r.slug)),
];
