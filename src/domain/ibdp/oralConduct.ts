/**
 * How the individual oral is conducted — the rules an IO simulator and its AI "teacher" must follow
 * (LB2020 guide pp.40–46 SL, 50–53 HL). Verbatim. Spec `ibdp §7`.
 *
 * In the real exam the student's own teacher conducts and marks the oral; the IB moderates a sample
 * from audio recordings. An app simulation stands in for the teacher, so the teacher's duties below
 * are the simulator's duties.
 */

import type { Level } from './course';
import { guide, type SourceRef } from './sources';

export interface OralPartConduct {
  id: 'preparation' | 'presentation' | 'follow-up-discussion' | 'general-discussion';
  name: string;
  what: string;
  timing: string;
}

export interface OralFormat {
  level: Level;
  parts: readonly OralPartConduct[];
  source: SourceRef;
}

export const ORAL_FORMAT: Record<Level, OralFormat> = {
  SL: {
    level: 'SL',
    parts: [
      {
        id: 'preparation',
        name: 'Supervised preparation time',
        what: 'The student is shown two visual stimuli, each relating to a different theme from the course. Each visual stimulus must be labelled in the target language with the theme to which it relates. The student chooses one of the visual stimuli and prepares a presentation directly related to the stimulus. During this time, the student is allowed to make brief working notes.',
        timing: '15 minutes',
      },
      {
        id: 'presentation',
        name: 'Part 1: Presentation',
        what: 'The student describes the visual stimulus and relates it to the relevant theme and the target culture(s).',
        timing: '3–4 minutes',
      },
      {
        id: 'follow-up-discussion',
        name: 'Part 2: Follow-up discussion',
        what: 'The teacher engages the student on the theme presented in part 1, expanding on what the student has provided in the presentation.',
        timing: '4–5 minutes',
      },
      {
        id: 'general-discussion',
        name: 'Part 3: General discussion',
        what: 'The teacher and student have a general discussion on at least one additional theme taken from the five themes around which the course is based.',
        timing: '5–6 minutes',
      },
    ],
    source: guide(43),
  },
  HL: {
    level: 'HL',
    parts: [
      {
        id: 'preparation',
        name: 'Supervised preparation time',
        what: 'The student is shown two extracts of up to approximately 300 words each: one from each of the two literary works studied during the course. The student chooses one of the extracts and prepares a presentation focused on the content of the extract. During this time, the student is allowed to make brief working notes.',
        timing: '20 minutes',
      },
      {
        id: 'presentation',
        name: 'Part 1: Presentation',
        what: 'The student presents the extract. The student may place the extract in relation to the literary work, but must spend the majority of the presentation discussing the events, ideas and messages in the extract itself.',
        timing: '3–4 minutes',
      },
      {
        id: 'follow-up-discussion',
        name: 'Part 2: Follow-up discussion',
        what: 'The teacher engages with the student on the content of the extract that the student has presented, expanding on observations that the student has provided in the presentation.',
        timing: '4–5 minutes',
      },
      {
        id: 'general-discussion',
        name: 'Part 3: General discussion',
        what: 'The teacher and student have a general discussion using one or more of the five themes of the syllabus as a starting point.',
        timing: '5–6 minutes',
      },
    ],
    source: guide(50),
  },
};

/** What makes a good stimulus — the brief for whoever authors the app's stimuli (pp.43, 51). */
export const STIMULUS_REQUIREMENTS = {
  SL: {
    definition: 'a “visual stimulus” may be a photo, a poster, an illustration or an advertisement.',
    languageOnImage:
      'Any language that naturally appears on the image should be minimal and must be in the target language. It must not provide vocabulary and structures that would give a student an unfair advantage.',
    effective: [
      'is clearly relevant to one of the five themes in the course',
      'is culturally relevant to the target language',
      'offers opportunities for students to demonstrate their international-mindedness',
      'offers sufficient visual text for students to describe a scene or situation',
      'allows the student to offer a personal interpretation',
      'enables the teacher to lead the student in a wider conversation',
      'is relevant and of interest to the student’s age group.',
    ],
    unseen: 'The students must not see these stimuli prior to the examination.',
    source: guide(43),
  },
  HL: {
    extract:
      'The teacher selects a range of extracts of up to approximately 300 words each, taken from both of the literary works studied in class.',
    labelled:
      'The extracts need to be copied onto plain paper and labelled to indicate which literary work is the source for each (title and author).',
    range:
      'the extract needs to allow the student to use a wide range of grammatical structures and provide opportunities to stimulate discussion following the presentation.',
    effective: [
      'is easy to identify from one of the literary works studied in class',
      'offers opportunities for the student to demonstrate intercultural understanding',
      'allows the student to engage with the scene or situation in the extract',
      'allows the student to offer a personal interpretation of the extract',
      'enables the student to actively engage with the teacher in a conversation about the extract',
      'enables the teacher to ask questions that are unique to each student.',
    ],
    source: guide(51),
  },
} as const;

/** What the student should do in the presentation (pp.44, 52; SL list as updated August 2021). */
export const PRESENTATION_EXPECTATIONS = {
  SL: {
    should: [
      'provide a brief description of the visual stimulus',
      'relate the visual stimulus to the relevant theme from the course',
      'make clear links to the target culture(s)',
      'express his or her opinions on the ideas implied in the visual stimulus.',
    ],
    /** Added in the August 2021 update: the target-culture link is what B1's top band requires. */
    culturalLinks: 'Students who do not make clear links to the target culture(s) will not score full marks for Criterion B1.',
    warning:
      'The presentation must be spontaneous and relate specifically to the content of the visual stimulus provided; pre-learned presentations on generic aspects of a course theme that do not directly focus on the ideas in the visual stimulus provided will not score high marks.',
    source: guide(44),
  },
  HL: {
    should: [
      'summarise the extract',
      'briefly relate the extract to the literary work as a whole',
      'express his or her opinions on the characters, events, ideas and themes presented in the extract.',
    ],
    warning:
      'Pre-rehearsed presentations on generic aspects of a literary work or presentations in the style of a “book review” that do not directly focus on the content of the extract provided are not the objective of this exercise.',
    source: guide(52),
  },
} as const;

/** What the examiner's questions in parts 2 and 3 must do (pp.45, 52–53). */
export const DISCUSSION_QUESTION_PURPOSES = {
  SL: {
    followUp: [
      'seek clarification or extension of observations made by the student in the presentation',
      'invite the student to interpret and evaluate ideas presented by the visual stimulus and the teacher',
      'encourage connections and comparisons with the student’s other cultural experiences',
      'provide the student with opportunities to demonstrate his or her understanding and appreciation of the target language culture(s)',
      'encourage the student to engage in authentic conversation to the best of his or her ability.',
    ],
    general: [
      'introduce at least one additional theme',
      'seek clarification or extension of observations made by the student in relation to the additional theme(s) broached',
      'invite the student to interpret and evaluate ideas that arise in the general discussion',
      'encourage connections and comparisons with the student’s other cultural experiences',
      'provide the student with opportunities to demonstrate their understanding and appreciation of the target language culture(s)',
      'encourage the student to engage in authentic conversation to the best of his or her ability',
      'allow an assessment of the student’s interactive skills.',
    ],
    openEnded:
      'The teacher should ask open-ended questions in order to offer the student the opportunity for authentic engagement, thus facilitating an assessment of the student’s interactive skills.',
    source: guide(45),
  },
  HL: {
    followUp: [
      'seek clarification or extension of observations made by the student in the presentation',
      'invite the student to interpret and evaluate ideas presented by the extract or the teacher',
      'encourage connections and comparisons with the student’s other cultural experiences, as appropriate',
      'provide the student with opportunities to demonstrate understanding and appreciation of the target language culture(s)',
      'encourage the student to engage in authentic conversation to the best of his or her ability.',
    ],
    general: [
      'use one or more of the course themes as a starting point',
      'seek clarification or extension of observations made by the student in relation to the additional theme(s) broached',
      'invite the student to interpret and evaluate ideas that arise in the general discussion',
      'encourage connections and comparisons with the student’s other cultural experiences',
      'provide the student with opportunities to demonstrate their understanding and appreciation of the target language culture(s)',
      'encourage the student to engage in authentic conversation to the best of his or her ability',
      'allow an assessment of the student’s interactive skills.',
    ],
    openEnded:
      'The teacher should ask open-ended questions in order to offer the student the opportunity for authentic engagement, thus facilitating an assessment of the student’s interactive skills.',
    source: guide(52, 53),
  },
} as const;

/** The conductor's duties, transitions and timing rules — identical at SL and HL except where noted (pp.44–46, 52–53). */
export const EXAMINER_CONDUCT = {
  role: [
    'ensure that the questions asked are adapted to the student’s ability and are designed to give the student every opportunity to show the full extent of the student’s language skills',
    'rephrase a question or statement, if a student is having difficulty understanding, in order to support the student and maintain the flow of the conversation',
    'avoid correcting the student or dominating the conversation',
    'ensure that students are allowed sufficient time to respond to questions.',
  ],
  signalTransitions:
    'the teacher should signal the changes between the respective parts through the use of an appropriate phrase.',
  doNotInterrupt:
    'The presentation should last 3–4 minutes, during which time the teacher should avoid interrupting the student, unless it is clear that guidance is needed.',
  interruptAtFour:
    'At four minutes, if the student has not drawn the presentation to a close, the teacher is expected to interrupt the presentation and make the transition to the second part of the individual oral assessment',
  timings:
    'Timings for the individual oral assessment are approximate, but should be adhered to as much as possible without disturbing the student. It is imperative that all three sections are adequately addressed.',
  notDominate:
    'The teacher is encouraged to interact with the student to facilitate an authentic discussion, but must avoid dominating the exchange.',
  stopListening: 'Examiners will be instructed to stop listening after 15 minutes.',
  neverStopRecording: 'Under no circumstances should a recording be stopped or modified in any way.',
  source: guide(44, 46),
} as const;

/** Preparation-room and authenticity rules (pp.40–41, 44, 52). */
export const PREPARATION_RULES = {
  notes:
    'Schools must provide students with a piece of paper on which to make brief working notes (a maximum of 10 bullet points) during the preparation time.',
  notesUse: 'They are not to be read aloud and must be retained by the teacher at the end of the interview.',
  noResources:
    'students may not bring into the preparation room any additional resources such as computers, mobile phones, class notes, dictionaries (either online or paper), copies of texts, and so on.',
  ownWork:
    'For both SL and HL students, the presentation in part 1 must be wholly the work of the student and it may not be written out in full and read aloud.',
  practiseAllowed:
    'The final internal assessment, for which marks will be submitted, must not be rehearsed as this would not reflect the student’s true ability to interact in the target language; however, the procedures and characteristics of the individual oral assessment can, and should, be practised during lessons, as should the development of verbal interaction between student and teacher.',
  targetLanguage: 'The internal assessment is to be conducted entirely in the target language.',
  noGroupWork:
    'Group work cannot be used as the final summative assessment submitted to the IB as the internal assessment individual oral.',
  source: guide(40, 41),
} as const;
