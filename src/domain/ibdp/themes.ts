/**
 * The five prescribed themes, their guiding principles, optional recommended topics and possible
 * questions (LB2020 guide pp.18–20). Spec `ibdp §3`.
 *
 * Prescribed vs optional matters for product copy and content generation:
 * the THEMES are prescribed and "must all be addressed equally"; the recommended TOPICS and the
 * possible QUESTIONS are "indicative content, not prescribed content" (p.18). Never tell a learner
 * a topic is "on the syllabus" as if it were required.
 *
 * French names (themes, guiding principles, topics) are the IB's own, verbatim from the French
 * course overview *Aperçu du cours — Langue B* (2018), p.2. Use them in French UI and on IO stimulus
 * labels (the oral stimulus "must be labelled in the target language with the theme", guide p.43).
 */

import { doc, guide, type SourceRef } from './sources';

const OVERVIEW_FR = doc('lang-b-overview-fr', 2);

export type ThemeId = 'identities' | 'experiences' | 'human-ingenuity' | 'social-organization' | 'sharing-the-planet';

export interface RecommendedTopic {
  id: string;
  name: string;
}

export interface Theme {
  id: ThemeId;
  name: string;
  guidingPrinciple: string;
  recommendedTopics: readonly RecommendedTopic[];
  possibleQuestions: readonly string[];
  source: SourceRef;
  /** The IB's own French wording; `topics` is in the same order as `recommendedTopics`. */
  french: { name: string; guidingPrinciple: string; topics: readonly string[]; source: SourceRef };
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
      { id: 'lifestyles', name: 'Lifestyles' },
      { id: 'health-and-well-being', name: 'Health and well-being' },
      { id: 'beliefs-and-values', name: 'Beliefs and values' },
      { id: 'subcultures', name: 'Subcultures' },
      { id: 'language-and-identity', name: 'Language and identity' },
    ],
    possibleQuestions: [
      'What constitutes an identity?',
      'How do we express our identity?',
      'What ideas and images do we associate with a healthy lifestyle?',
      'How do language and culture contribute to form our identity?',
    ],
    source: guide(19),
    french: {
      name: 'Identités',
      guidingPrinciple: 'Explorer la nature du soi et ce que signifie « être humain ».',
      topics: [
        'Styles de vie',
        'Santé et bien-être',
        'Convictions et valeurs',
        'Sous-cultures',
        'Langue et identité',
      ],
      source: OVERVIEW_FR,
    },
  },
  {
    id: 'experiences',
    name: 'Experiences',
    guidingPrinciple: 'Explore and tell the stories of the events, experiences and journeys that shape our lives.',
    recommendedTopics: [
      { id: 'leisure-activities', name: 'Leisure activities' },
      { id: 'holidays-and-travel', name: 'Holidays and travel' },
      { id: 'life-stories', name: 'Life stories' },
      { id: 'rites-of-passage', name: 'Rites of passage' },
      { id: 'customs-and-traditions', name: 'Customs and traditions' },
      { id: 'migration', name: 'Migration' },
    ],
    possibleQuestions: [
      'How does travel broaden our horizons?',
      'How does our past shape our present and our future?',
      'How and why do different cultures mark important moments in life?',
      'How would living in another culture affect our worldview?',
    ],
    source: guide(19),
    french: {
      name: 'Expériences',
      guidingPrinciple: 'Explorer et faire le récit des événements, des expériences et des voyages qui façonnent notre vie.',
      topics: [
        'Activités de loisirs',
        'Vacances et voyages',
        'Récits de vie',
        'Rites de passage',
        'Coutumes et traditions',
        'Migration',
      ],
      source: OVERVIEW_FR,
    },
  },
  {
    id: 'human-ingenuity',
    name: 'Human ingenuity',
    guidingPrinciple: 'Explore the ways in which human creativity and innovation affect our world.',
    recommendedTopics: [
      { id: 'entertainment', name: 'Entertainment' },
      { id: 'artistic-expressions', name: 'Artistic expressions' },
      { id: 'communication-and-media', name: 'Communication and media' },
      { id: 'technology', name: 'Technology' },
      { id: 'scientific-innovation', name: 'Scientific innovation' },
    ],
    possibleQuestions: [
      'How do developments in science and technology influence our lives?',
      'How do the arts help us understand the world?',
      'What can we learn about a culture through its artistic expression?',
      'How do the media change the way we relate to each other?',
    ],
    source: guide(19),
    french: {
      name: 'Ingéniosité humaine',
      guidingPrinciple: 'Explorer les façons dont la créativité et l’innovation humaines influent sur notre monde.',
      topics: [
        'Divertissements',
        'Expressions artistiques',
        'Communications et médias',
        'Technologie',
        'Innovation scientifique',
      ],
      source: OVERVIEW_FR,
    },
  },
  {
    id: 'social-organization',
    name: 'Social organization',
    guidingPrinciple:
      'Explore the ways in which groups of people organize themselves, or are organized, through common systems or interests.',
    recommendedTopics: [
      { id: 'social-relationships', name: 'Social relationships' },
      { id: 'community', name: 'Community' },
      { id: 'social-engagement', name: 'Social engagement' },
      { id: 'education', name: 'Education' },
      { id: 'the-working-world', name: 'The working world' },
      { id: 'law-and-order', name: 'Law and order' },
    ],
    possibleQuestions: [
      'What is the individual’s role in the community?',
      'What role do rules and regulations play in the formation of a society?',
      'What role does language play in a society?',
      'What opportunities and challenges does the 21st-century workplace bring?',
    ],
    source: guide(20),
    french: {
      name: 'Organisation sociale',
      guidingPrinciple: 'Explorer les façons dont des groupes de personnes s’organisent ou sont organisés autour de systèmes ou de centres d’intérêt communs.',
      topics: [
        'Relations sociales',
        'Communauté',
        'Engagement social',
        'Éducation',
        'Monde du travail',
        'Ordre public',
      ],
      source: OVERVIEW_FR,
    },
  },
  {
    id: 'sharing-the-planet',
    name: 'Sharing the planet',
    guidingPrinciple:
      'Explore the challenges and opportunities faced by individuals and communities in the modern world.',
    recommendedTopics: [
      { id: 'the-environment', name: 'The environment' },
      { id: 'human-rights', name: 'Human rights' },
      { id: 'peace-and-conflict', name: 'Peace and conflict' },
      { id: 'equality', name: 'Equality' },
      { id: 'globalization', name: 'Globalization' },
      { id: 'ethics', name: 'Ethics' },
      { id: 'urban-and-rural-environment', name: 'Urban and rural environment' },
    ],
    possibleQuestions: [
      'What environmental and social issues present challenges to the world, and how can these challenges be overcome?',
      'What ethical issues arise from living in the modern world, and how do we resolve them?',
      'What challenges and benefits does globalization bring?',
      'What challenges and benefits result from changes in urban and rural environments?',
    ],
    source: guide(20),
    french: {
      name: 'Partage de la planète',
      guidingPrinciple: 'Explorer les difficultés que rencontrent les individus et les communautés, ainsi que les possibilités qui s’offrent à eux dans le monde moderne.',
      topics: [
        'Environnement',
        'Droits de l’homme',
        'Paix et conflits',
        'Égalité',
        'Mondialisation',
        'Éthique',
        'Environnements urbains et ruraux',
      ],
      source: OVERVIEW_FR,
    },
  },
];

export function themeById(id: ThemeId): Theme {
  const theme = THEMES.find((entry) => entry.id === id);
  if (!theme) throw new Error(`Unknown IB theme: ${id}`);
  return theme;
}
