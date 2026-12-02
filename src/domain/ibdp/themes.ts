/**
 * The five prescribed themes, their guiding principles, optional recommended topics and possible
 * questions (LB2020 guide pp.18–20). Spec `ibdp §3`.
 *
 * Prescribed vs optional matters for product copy and content generation:
 * the THEMES are prescribed and "must all be addressed equally"; the recommended TOPICS and the
 * possible QUESTIONS are "indicative content, not prescribed content" (p.18). Never tell a learner
 * a topic is "on the syllabus" as if it were required.
 *
 * `appLabelFr` is the app's own French label for a topic (not IB wording). The French theme names
 * come from the French edition of the guide via secondary sources (`theme-names-fr`).
 */

import { guide, unsourced, type SourceRef } from './sources';

export type ThemeId = 'identities' | 'experiences' | 'human-ingenuity' | 'social-organization' | 'sharing-the-planet';

export interface RecommendedTopic {
  id: string;
  name: string;
  appLabelFr: string;
}

export interface Theme {
  id: ThemeId;
  name: string;
  guidingPrinciple: string;
  recommendedTopics: readonly RecommendedTopic[];
  possibleQuestions: readonly string[];
  source: SourceRef;
  french: { name: string; source: SourceRef };
}

export const THEMES_STATUS = {
  prescribed: 'The five prescribed themes must all be addressed equally in the language B course',
  topicsNotPrescribed:
    'The recommended topics are to be considered indicative content, not prescribed content, for the language B course. The themes are prescribed, but the recommended topics and possible questions for each theme are not prescribed.',
  source: guide(18),
} as const;

export const THEMES: readonly Theme[] = [
  {
    id: 'identities',
    name: 'Identities',
    guidingPrinciple: 'Explore the nature of the self and what it is to be human.',
    recommendedTopics: [
      { id: 'lifestyles', name: 'Lifestyles', appLabelFr: 'Les modes de vie' },
      { id: 'health-and-well-being', name: 'Health and well-being', appLabelFr: 'La santé et le bien-être' },
      { id: 'beliefs-and-values', name: 'Beliefs and values', appLabelFr: 'Les croyances et les valeurs' },
      { id: 'subcultures', name: 'Subcultures', appLabelFr: 'Les sous-cultures' },
      { id: 'language-and-identity', name: 'Language and identity', appLabelFr: 'La langue et l’identité' },
    ],
    possibleQuestions: [
      'What constitutes an identity?',
      'How do we express our identity?',
      'What ideas and images do we associate with a healthy lifestyle?',
      'How do language and culture contribute to form our identity?',
    ],
    source: guide(19),
    french: { name: 'Identités', source: unsourced('theme-names-fr') },
  },
  {
    id: 'experiences',
    name: 'Experiences',
    guidingPrinciple: 'Explore and tell the stories of the events, experiences and journeys that shape our lives.',
    recommendedTopics: [
      { id: 'leisure-activities', name: 'Leisure activities', appLabelFr: 'Les loisirs' },
      { id: 'holidays-and-travel', name: 'Holidays and travel', appLabelFr: 'Les vacances et les voyages' },
      { id: 'life-stories', name: 'Life stories', appLabelFr: 'Les récits de vie' },
      { id: 'rites-of-passage', name: 'Rites of passage', appLabelFr: 'Les rites de passage' },
      { id: 'customs-and-traditions', name: 'Customs and traditions', appLabelFr: 'Les coutumes et les traditions' },
      { id: 'migration', name: 'Migration', appLabelFr: 'La migration' },
    ],
    possibleQuestions: [
      'How does travel broaden our horizons?',
      'How does our past shape our present and our future?',
      'How and why do different cultures mark important moments in life?',
      'How would living in another culture affect our worldview?',
    ],
    source: guide(19),
    french: { name: 'Expériences', source: unsourced('theme-names-fr') },
  },
  {
    id: 'human-ingenuity',
    name: 'Human ingenuity',
    guidingPrinciple: 'Explore the ways in which human creativity and innovation affect our world.',
    recommendedTopics: [
      { id: 'entertainment', name: 'Entertainment', appLabelFr: 'Le divertissement' },
      { id: 'artistic-expressions', name: 'Artistic expressions', appLabelFr: 'Les expressions artistiques' },
      { id: 'communication-and-media', name: 'Communication and media', appLabelFr: 'La communication et les médias' },
      { id: 'technology', name: 'Technology', appLabelFr: 'La technologie' },
      { id: 'scientific-innovation', name: 'Scientific innovation', appLabelFr: 'L’innovation scientifique' },
    ],
    possibleQuestions: [
      'How do developments in science and technology influence our lives?',
      'How do the arts help us understand the world?',
      'What can we learn about a culture through its artistic expression?',
      'How do the media change the way we relate to each other?',
    ],
    source: guide(19),
    french: { name: 'Ingéniosité humaine', source: unsourced('theme-names-fr') },
  },
  {
    id: 'social-organization',
    name: 'Social organization',
    guidingPrinciple:
      'Explore the ways in which groups of people organize themselves, or are organized, through common systems or interests.',
    recommendedTopics: [
      { id: 'social-relationships', name: 'Social relationships', appLabelFr: 'Les relations sociales' },
      { id: 'community', name: 'Community', appLabelFr: 'La communauté' },
      { id: 'social-engagement', name: 'Social engagement', appLabelFr: 'L’engagement social' },
      { id: 'education', name: 'Education', appLabelFr: 'L’éducation' },
      { id: 'the-working-world', name: 'The working world', appLabelFr: 'Le monde du travail' },
      { id: 'law-and-order', name: 'Law and order', appLabelFr: 'La loi et l’ordre public' },
    ],
    possibleQuestions: [
      'What is the individual’s role in the community?',
      'What role do rules and regulations play in the formation of a society?',
      'What role does language play in a society?',
      'What opportunities and challenges does the 21st-century workplace bring?',
    ],
    source: guide(20),
    french: { name: 'Organisation sociale', source: unsourced('theme-names-fr') },
  },
  {
    id: 'sharing-the-planet',
    name: 'Sharing the planet',
    guidingPrinciple:
      'Explore the challenges and opportunities faced by individuals and communities in the modern world.',
    recommendedTopics: [
      { id: 'the-environment', name: 'The environment', appLabelFr: 'L’environnement' },
      { id: 'human-rights', name: 'Human rights', appLabelFr: 'Les droits humains' },
      { id: 'peace-and-conflict', name: 'Peace and conflict', appLabelFr: 'La paix et les conflits' },
      { id: 'equality', name: 'Equality', appLabelFr: 'L’égalité' },
      { id: 'globalization', name: 'Globalization', appLabelFr: 'La mondialisation' },
      { id: 'ethics', name: 'Ethics', appLabelFr: 'L’éthique' },
      { id: 'urban-and-rural-environment', name: 'Urban and rural environment', appLabelFr: 'L’environnement urbain et rural' },
    ],
    possibleQuestions: [
      'What environmental and social issues present challenges to the world, and how can these challenges be overcome?',
      'What ethical issues arise from living in the modern world, and how do we resolve them?',
      'What challenges and benefits does globalization bring?',
      'What challenges and benefits result from changes in urban and rural environments?',
    ],
    source: guide(20),
    french: { name: 'Partage de la planète', source: unsourced('theme-names-fr') },
  },
];

export function themeById(id: ThemeId): Theme {
  const theme = THEMES.find((entry) => entry.id === id);
  if (!theme) throw new Error(`Unknown IB theme: ${id}`);
  return theme;
}
