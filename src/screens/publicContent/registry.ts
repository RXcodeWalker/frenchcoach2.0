import { createElement, type ReactElement } from 'react';
import { TOPIC_PAGES } from '../../data/seo/topics';
import { ROLE_PLAY_EXAMPLES } from '../../data/seo/rolePlays';
import { IDIOM_PAGES } from '../../data/seo/idioms';
import { CULTURE_PAGES } from '../../data/seo/culture';
import {
  CULTURE_HUB_PATH,
  IDIOMS_HUB_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  ROLEPLAY_HUB_PATH,
  TOPICS_HUB_PATH,
  culturePath,
  idiomPath,
  rolePlayPath,
  topicPath,
} from '../../data/seo/paths';
import { TopicsHub } from './TopicsHub';
import { RolePlayHub } from './RolePlayHub';
import { IdiomsHub } from './IdiomsHub';
import { CultureHub } from './CultureHub';
import { TopicPageView } from './TopicPageView';
import { RolePlayExampleView } from './RolePlayExampleView';
import { IdiomPageView } from './IdiomPageView';
import { CulturePageView } from './CulturePageView';
import { MarkingGuide } from './MarkingGuide';
import { CommonMistakes } from './CommonMistakes';

/**
 * The page element for a public-content path, or undefined for any other path.
 * Used by the build-time prerender (scripts/seo/prerender.ts), which renders the
 * page with no router — the same views the lazy routes render in the app.
 */
export function publicContentElement(path: string): ReactElement | undefined {
  if (path === TOPICS_HUB_PATH) return createElement(TopicsHub);
  if (path === ROLEPLAY_HUB_PATH) return createElement(RolePlayHub);
  if (path === MARKING_PATH) return createElement(MarkingGuide);
  if (path === MISTAKES_PATH) return createElement(CommonMistakes);
  if (path === IDIOMS_HUB_PATH) return createElement(IdiomsHub);
  if (path === CULTURE_HUB_PATH) return createElement(CultureHub);
  const topic = TOPIC_PAGES.find((t) => topicPath(t.slug) === path);
  if (topic) return createElement(TopicPageView, { slug: topic.slug });
  const example = ROLE_PLAY_EXAMPLES.find((r) => rolePlayPath(r.slug) === path);
  if (example) return createElement(RolePlayExampleView, { slug: example.slug });
  const idiom = IDIOM_PAGES.find((i) => idiomPath(i.slug) === path);
  if (idiom) return createElement(IdiomPageView, { slug: idiom.slug });
  const culture = CULTURE_PAGES.find((c) => culturePath(c.slug) === path);
  if (culture) return createElement(CulturePageView, { slug: culture.slug });
  return undefined;
}
