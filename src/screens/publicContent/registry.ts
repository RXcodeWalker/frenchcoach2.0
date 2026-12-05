import { createElement, type ReactElement } from 'react';
import { TOPIC_PAGES } from '../../data/seo/topics';
import { ROLE_PLAY_EXAMPLES } from '../../data/seo/rolePlays';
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
} from '../../data/seo/paths';
import { TopicsHub } from './TopicsHub';
import { RolePlayHub } from './RolePlayHub';
import { TopicPageView } from './TopicPageView';
import { RolePlayExampleView } from './RolePlayExampleView';
import { MarkingGuide } from './MarkingGuide';
import { CommonMistakes } from './CommonMistakes';
import { AnswerUpgrades } from './AnswerUpgrades';
import { ExaminerSurvival } from './ExaminerSurvival';
import { CheatSheet } from './CheatSheet';
import { WritingCrossover } from './WritingCrossover';
import { SentenceFrames } from './SentenceFrames';
import { SpeakingTraps } from './SpeakingTraps';
import { RevisionPlan } from './RevisionPlan';
import { ParentsTeachers } from './ParentsTeachers';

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
  if (path === ANSWER_UPGRADES_PATH) return createElement(AnswerUpgrades);
  if (path === EXAMINER_SURVIVAL_PATH) return createElement(ExaminerSurvival);
  if (path === CHEAT_SHEET_PATH) return createElement(CheatSheet);
  if (path === WRITING_CROSSOVER_PATH) return createElement(WritingCrossover);
  if (path === SENTENCE_FRAMES_PATH) return createElement(SentenceFrames);
  if (path === SPEAKING_TRAPS_PATH) return createElement(SpeakingTraps);
  if (path === REVISION_PLAN_PATH) return createElement(RevisionPlan);
  if (path === PARENTS_TEACHERS_PATH) return createElement(ParentsTeachers);
  const topic = TOPIC_PAGES.find((t) => topicPath(t.slug) === path);
  if (topic) return createElement(TopicPageView, { slug: topic.slug });
  const example = ROLE_PLAY_EXAMPLES.find((r) => rolePlayPath(r.slug) === path);
  if (example) return createElement(RolePlayExampleView, { slug: example.slug });
  return undefined;
}
