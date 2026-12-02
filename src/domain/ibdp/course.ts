/**
 * IB DP Language B — the course itself: levels, aims, assessment objectives, skills by level,
 * HL literature and TOK links. Edition LB2020. Spec `ibdp §1`, `ibdp §3`.
 * Strings inside `exact`-sourced objects are verbatim (see `sources.ts`).
 */

import { doc, guide, guideParaphrase, type SourceRef } from './sources';

export type Level = 'SL' | 'HL';

export const LEVELS: readonly Level[] = ['SL', 'HL'];

export interface LevelFacts {
  level: Level;
  teachingHours: number;
  /** CEFR levels the IB-commissioned benchmarking study suggests for comfortable entry. A placement hint, not a requirement. */
  suggestedEntryCefr: readonly ['A2', 'B1'] | readonly ['B1', 'B2'];
  /** Two literary works originally written in the target language are studied (HL only). */
  literaryWorks: 0 | 2;
  availability: SourceRef;
  source: SourceRef;
}

export const LEVEL_FACTS: Record<Level, LevelFacts> = {
  SL: {
    level: 'SL',
    teachingHours: 150,
    suggestedEntryCefr: ['A2', 'B1'],
    literaryWorks: 0,
    // The IB set separate French B SL and HL papers in May 2025.
    availability: doc('french-b-sl-p2-listening-m25', 2, 'paraphrase'),
    // Hours p.17 ("150 hours to complete SL courses"); CEFR p.11; literature HL-only p.6.
    source: guideParaphrase(6, 17),
  },
  HL: {
    level: 'HL',
    teachingHours: 240,
    suggestedEntryCefr: ['B1', 'B2'],
    literaryWorks: 2,
    availability: doc('french-b-hl-p2-listening-m25', 2, 'paraphrase'),
    source: guideParaphrase(6, 17),
  },
};

export const COURSE_DESCRIPTION = {
  text: [
    'Language B is a language acquisition course designed for students with some previous experience of the target language.',
    'In the language B course, students further develop their ability to communicate in the target language through the study of language, themes and texts.',
    'In doing so, they also develop conceptual understandings of how language works, as appropriate to the level of the course.',
  ],
  source: guide(6),
} as const;

export const CEFR_PLACEMENT = {
  text: [
    'This study suggests that students already at CEFR A2 or B1 in the target language can comfortably take language B SL.',
    'Students already at CEFR B1 or B2 can comfortably take language B HL.',
  ],
  source: guide(11),
} as const;

export const DISTINCTION_SL_HL = {
  bothLevels: [
    'At both levels of language B (SL and HL), students learn to communicate in the target language in familiar and unfamiliar contexts.',
    'They describe situations, narrate events, make comparisons, explain problems, and state and support their personal opinions on a variety of topics relating to course content.',
    'The study of two literary works originally written in the target language is required only at language B HL.',
  ],
  hlExtension: [
    'At HL, students are expected to extend the range and complexity of the language they use and understand in order to communicate.',
    'They continue to develop their knowledge of vocabulary and grammar, as well as their conceptual understanding of how language works, in order to construct, analyse and evaluate arguments on a variety of topics relating to course content and the target language culture(s).',
  ],
  source: guide(6, 7),
} as const;

export type SkillArea = 'receptive' | 'productive' | 'interactive';

/** What a student at each level can do, per skill area — the guide's own level description. */
export const SKILLS_BY_LEVEL: Record<Level, { skills: Record<SkillArea, string>; source: SourceRef }> = {
  SL: {
    skills: {
      receptive:
        'Students understand a range of written and spoken authentic personal, professional and mass media texts on topics of interest. They understand descriptions of events, feelings and wishes; they understand comparisons and recognize a straightforward, linear argument. They use context to deduce the meaning of sentences and unknown words and phrases.',
      productive:
        'Students write texts for a variety of purposes and make oral presentations on topics of interest. They write descriptive texts and personal correspondence; they make comparisons, narrate stories, provide detailed accounts, and express their thoughts and opinions on abstract or cultural topics.',
      interactive:
        'Students initiate and maintain the flow of conversations and discussions. They express and respond to opinions and feelings on a variety of topics. They use and understand clear speech on a variety of topics relating to course content and the culture(s) of the target language. Students use a variety of strategies to negotiate meaning and foster communication.',
    },
    source: guide(6, 7),
  },
  HL: {
    skills: {
      receptive:
        'Students understand and evaluate a wide variety of written and spoken authentic personal, professional and mass media texts; they understand fundamental elements of literary texts such as theme, plot and character. They analyse arguments, distinguishing main points from relevant supporting details and explanations. They use a variety of strategies to deduce meaning.',
      productive:
        'Students present and develop their ideas and opinions on a variety of topics, both orally and in writing. They construct and support arguments with explanations and examples. They speak and write at length, and with purpose, in order to meet a wide range of communicative needs: describing, narrating, comparing, explaining, persuading, justifying, evaluating.',
      interactive:
        'Students initiate, maintain and close oral exchanges, displaying some ability to make adjustments in style or emphasis. They use a variety of strategies to maintain the flow of conversations and discussions on a variety of topics relating to course content and the culture(s) of the target language. Students are adept in negotiating meaning and fostering communication.',
    },
    source: guide(7),
  },
};

/** The eight aims, common to language B and language ab initio. */
export const AIMS = {
  items: [
    'Develop international-mindedness through the study of languages, cultures, and ideas and issues of global significance.',
    'Enable students to communicate in the language they have studied in a range of contexts and for a variety of purposes.',
    'Encourage, through the study of texts and through social interaction, an awareness and appreciation of a variety of perspectives of people from diverse cultures.',
    'Develop students’ understanding of the relationship between the languages and cultures with which they are familiar.',
    'Develop students’ awareness of the importance of language in relation to other areas of knowledge.',
    'Provide students, through language learning and the process of inquiry, with opportunities for intellectual engagement and the development of critical- and creative-thinking skills.',
    'Provide students with a basis for further study, work and leisure through the use of an additional language.',
    'Foster curiosity, creativity and a lifelong enjoyment of language learning.',
  ],
  source: guide(13),
} as const;

export type AssessmentObjectiveId = 1 | 2 | 3 | 4 | 5;

export interface AssessmentObjective {
  id: AssessmentObjectiveId;
  text: string;
  source: SourceRef;
}

/** The five assessment objectives (numbered as in the guide; command terms cite these numbers). */
export const ASSESSMENT_OBJECTIVES: readonly AssessmentObjective[] = [
  { id: 1, text: 'Communicate clearly and effectively in a range of contexts and for a variety of purposes.', source: guide(14) },
  {
    id: 2,
    text: 'Understand and use language appropriate to a range of interpersonal and/or intercultural contexts and audiences.',
    source: guide(14),
  },
  {
    id: 3,
    text: 'Understand and use language to express and respond to a range of ideas with fluency and accuracy.',
    source: guide(14),
  },
  { id: 4, text: 'Identify, organize and present ideas on a range of topics.', source: guide(14) },
  {
    id: 5,
    text: 'Understand, analyse and reflect upon a range of written, audio, visual and audio-visual texts.',
    source: guide(14),
  },
];

export type ComponentId = 'paper1' | 'paper2' | 'individualOral';

/** Which components address which objective ("Assessment objectives in practice", pp.15–16). */
export const OBJECTIVES_BY_COMPONENT: { map: Record<ComponentId, readonly AssessmentObjectiveId[]>; source: SourceRef } = {
  map: {
    paper1: [1, 2, 3, 4],
    paper2: [2, 3, 5],
    individualOral: [1, 2, 3, 4, 5],
  },
  source: guideParaphrase(15, 16),
};

export const LITERATURE_HL = {
  requirement:
    'the study of two literary works originally written in the target language is a requirement at HL in language B.',
  expectation:
    'HL students are expected to understand fundamental elements of the literary works studied, such as themes, plot and characters.',
  notLiteraryCriticism:
    'It must be emphasized that literary criticism is not an objective of the language B course; literary criticism lies within the remit of the DP studies in language and literature courses.',
  purpose:
    'In language acquisition courses, specifically language B HL, literature is intended as a stimulus for ideas to be explored, principally through oral assessment.',
  worksDefinition: 'The term “literary works” refers to works of prose fiction, prose non-fiction, poetry and drama.',
  notTranslations:
    'Works in translation or “easy reader” versions of literary texts are not helpful for students to achieve the aims and objectives of the course and must be avoided.',
  notTooHard:
    'Literary works that feature a high degree of linguistic complexity, arcane language or an enigmatic subject matter are not appropriate in the DP language acquisition classroom context.',
  ioStimulus:
    'one of the literary texts studied during the course must serve as the stimulus for the individual oral assessment at HL.',
  source: guide(22, 23),
} as const;

/** TOK discussion questions the guide offers as examples — "not meant to be either prescriptive or exhaustive". */
export const TOK_QUESTIONS = {
  items: [
    'Is it possible to think without language?',
    'What would be lost if the whole world shared one common language?',
    'If people speak more than one language, is what they know different in each language?',
    'Do you think maths, logic or music should be classified as languages?',
    'In what ways can language be used to influence, persuade or manipulate people?',
    'Does language describe our experience of the world, or does it actively shape our experience of the world?',
    'How are metaphors used in the construction of knowledge?',
    'To what extent is our perspective determined by our membership of a particular culture?',
    'To what extent are we aware of the impact of culture on what we believe or know?',
    'Is there anything that is true for all cultures?',
  ],
  source: guide(8),
} as const;
