/**
 * Assessment outline for IB DP Language B, edition LB2020 (guide pp.29–32, 36, 40–53).
 * Numbers only; descriptors are in `criteria.ts`, oral conduct in `oralConduct.ts`. Spec `ibdp §4`–`§7`.
 *
 * Weights are percentages of the final course mark. The guide gives component weights only; how
 * component marks combine into an IB grade 1–7 needs session grade boundaries (`grade-boundaries`),
 * which the app does not have — never present a grade.
 */

import type { ComponentId, Level } from './course';
import { doc, guide, guideParaphrase, unsourced, type SourceRef } from './sources';

export interface MinuteRange {
  min: number;
  max: number;
}

export interface Paper1Spec {
  id: 'paper1';
  skill: 'productive-writing';
  durationMinutes: number;
  weightPercent: number;
  maxMarks: number;
  /** Tasks offered; the student answers one. */
  tasksOffered: 3;
  tasksAnswered: 1;
  eachTaskFromDifferentTheme: true;
  /** Text type is chosen from those listed in that task's examination instructions. */
  textTypeChoice: 'from-examination-instructions';
  wordRange: { min: number; max: number };
  wordRangeEnforcement: SourceRef;
  dictionariesAllowed: false;
  /** "Students’ factual knowledge of topics within the themes will not be tested" (p.32). */
  testsFactualKnowledge: false;
  source: SourceRef;
}

export interface Paper2SectionSpec {
  id: 'listening' | 'reading';
  durationMinutes: number;
  weightPercent: number;
  maxMarks: number;
  passages: 3;
  source: SourceRef;
}

export interface Paper2Spec {
  id: 'paper2';
  skill: 'receptive-listening-reading';
  durationMinutes: number;
  weightPercent: number;
  maxMarks: number;
  sections: readonly [Paper2SectionSpec, Paper2SectionSpec];
  /** Passages and answers are both in the target language (p.32). */
  answersInTargetLanguage: true;
  testsFactualKnowledge: false;
  markedBy: 'markscheme';
  dictionariesAllowed: false;
  /** How the listening section is run — from the cover of the IB's May 2025 French B papers, not the guide. */
  listeningConduct: ListeningConduct;
  /** Reading-section item formats and conduct: no reading paper has been read. */
  readingFormat: SourceRef;
  source: SourceRef;
}

export interface ListeningConduct {
  audioTexts: 3;
  /** Each audio text is played twice. */
  playsPerText: 2;
  /** Pause before each text is repeated. */
  pauseBeforeRepeatMinutes: 2;
  /** Reading time at the start of each audio text. */
  readingTimePerTextMinutes: 4;
  /** Each question is worth 1 mark unless the paper says otherwise. */
  defaultMarksPerQuestion: 1;
  /** Notes are allowed in the spaces provided and are not marked. */
  notesMarked: false;
  source: SourceRef;
}

export interface OralPartSpec {
  id: 'presentation' | 'follow-up-discussion' | 'general-discussion';
  minutes: MinuteRange;
}

export interface IndividualOralSpec {
  id: 'individualOral';
  skill: 'interactive-productive-speaking';
  assessment: 'internal';
  weightPercent: number;
  maxMarks: number;
  stimulus: 'visual' | 'literary-extract';
  /** Stimuli the student is shown; they choose one. */
  stimuliOffered: 2;
  /** SL: the two visual stimuli relate to different themes. HL: one extract from each literary work. */
  stimulusPairing: 'different-themes' | 'one-from-each-literary-work';
  /** HL only: "up to approximately 300 words". */
  extractApproxMaxWords: number | null;
  preparationMinutes: number;
  /** Brief working notes, bullet points only; reference only, never read aloud (pp.40, 44, 52). */
  maxNoteBullets: 10;
  durationMinutes: MinuteRange;
  /** "Examiners will be instructed to stop listening after 15 minutes" (pp.45, 53). */
  moderatorStopsListeningAfterMinutes: 15;
  parts: readonly [OralPartSpec, OralPartSpec, OralPartSpec];
  conductedInTargetLanguage: true;
  scheduledInFinalYear: true;
  audioRecorded: true;
  source: SourceRef;
}

export interface LevelAssessment {
  level: Level;
  externalWeightPercent: number;
  externalDurationMinutes: number;
  internalWeightPercent: number;
  /** Marks → IB grade 1–7 is set per session; past sessions' tables are in `gradeBoundaries.ts`. */
  gradeBoundaries: SourceRef;
  paper1: Paper1Spec;
  paper2: Paper2Spec;
  individualOral: IndividualOralSpec;
  source: SourceRef;
}

const ORAL_PARTS: IndividualOralSpec['parts'] = [
  { id: 'presentation', minutes: { min: 3, max: 4 } },
  { id: 'follow-up-discussion', minutes: { min: 4, max: 5 } },
  { id: 'general-discussion', minutes: { min: 5, max: 6 } },
];

export const ASSESSMENT: Record<Level, LevelAssessment> = {
  SL: {
    level: 'SL',
    externalWeightPercent: 75,
    externalDurationMinutes: 180,
    internalWeightPercent: 25,
    gradeBoundaries: doc('boundaries-m2025', 1, 'paraphrase'),
    paper1: {
      id: 'paper1',
      skill: 'productive-writing',
      durationMinutes: 75,
      weightPercent: 25,
      maxMarks: 30,
      tasksOffered: 3,
      tasksAnswered: 1,
      eachTaskFromDifferentTheme: true,
      textTypeChoice: 'from-examination-instructions',
      wordRange: { min: 250, max: 400 },
      wordRangeEnforcement: unsourced('examiner-instructions-2026'),
      dictionariesAllowed: false,
      testsFactualKnowledge: false,
      source: guideParaphrase(29, 32),
    },
    paper2: {
      id: 'paper2',
      skill: 'receptive-listening-reading',
      durationMinutes: 105,
      weightPercent: 50,
      maxMarks: 65,
      sections: [
        { id: 'listening', durationMinutes: 45, weightPercent: 25, maxMarks: 25, passages: 3, source: guideParaphrase(29) },
        { id: 'reading', durationMinutes: 60, weightPercent: 25, maxMarks: 40, passages: 3, source: guideParaphrase(29) },
      ],
      answersInTargetLanguage: true,
      testsFactualKnowledge: false,
      markedBy: 'markscheme',
      dictionariesAllowed: false,
      listeningConduct: {
        audioTexts: 3,
        playsPerText: 2,
        pauseBeforeRepeatMinutes: 2,
        readingTimePerTextMinutes: 4,
        defaultMarksPerQuestion: 1,
        notesMarked: false,
        source: doc('french-b-sl-p2-listening-m25', 2, 'paraphrase'),
      },
      readingFormat: unsourced('paper2-reading-format'),
      source: guideParaphrase(29, 32),
    },
    individualOral: {
      id: 'individualOral',
      skill: 'interactive-productive-speaking',
      assessment: 'internal',
      weightPercent: 25,
      maxMarks: 30,
      stimulus: 'visual',
      stimuliOffered: 2,
      stimulusPairing: 'different-themes',
      extractApproxMaxWords: null,
      preparationMinutes: 15,
      maxNoteBullets: 10,
      durationMinutes: { min: 12, max: 15 },
      moderatorStopsListeningAfterMinutes: 15,
      parts: ORAL_PARTS,
      conductedInTargetLanguage: true,
      scheduledInFinalYear: true,
      audioRecorded: true,
      source: guideParaphrase(40, 45),
    },
    // "External assessment (3 hours)" = 1 h 15 + 1 h 45 (p.29).
    source: guideParaphrase(29),
  },
  HL: {
    level: 'HL',
    externalWeightPercent: 75,
    externalDurationMinutes: 210,
    internalWeightPercent: 25,
    gradeBoundaries: doc('boundaries-m2025', 1, 'paraphrase'),
    paper1: {
      id: 'paper1',
      skill: 'productive-writing',
      durationMinutes: 90,
      weightPercent: 25,
      maxMarks: 30,
      tasksOffered: 3,
      tasksAnswered: 1,
      eachTaskFromDifferentTheme: true,
      textTypeChoice: 'from-examination-instructions',
      wordRange: { min: 450, max: 600 },
      wordRangeEnforcement: unsourced('examiner-instructions-2026'),
      dictionariesAllowed: false,
      testsFactualKnowledge: false,
      source: guideParaphrase(30, 36),
    },
    paper2: {
      id: 'paper2',
      skill: 'receptive-listening-reading',
      durationMinutes: 120,
      weightPercent: 50,
      maxMarks: 65,
      sections: [
        { id: 'listening', durationMinutes: 60, weightPercent: 25, maxMarks: 25, passages: 3, source: guideParaphrase(30) },
        { id: 'reading', durationMinutes: 60, weightPercent: 25, maxMarks: 40, passages: 3, source: guideParaphrase(30) },
      ],
      answersInTargetLanguage: true,
      testsFactualKnowledge: false,
      markedBy: 'markscheme',
      dictionariesAllowed: false,
      listeningConduct: {
        audioTexts: 3,
        playsPerText: 2,
        pauseBeforeRepeatMinutes: 2,
        readingTimePerTextMinutes: 4,
        defaultMarksPerQuestion: 1,
        notesMarked: false,
        source: doc('french-b-hl-p2-listening-m25', 2, 'paraphrase'),
      },
      readingFormat: unsourced('paper2-reading-format'),
      source: guideParaphrase(30, 36),
    },
    individualOral: {
      id: 'individualOral',
      skill: 'interactive-productive-speaking',
      assessment: 'internal',
      weightPercent: 25,
      maxMarks: 30,
      stimulus: 'literary-extract',
      stimuliOffered: 2,
      stimulusPairing: 'one-from-each-literary-work',
      extractApproxMaxWords: 300,
      preparationMinutes: 20,
      maxNoteBullets: 10,
      durationMinutes: { min: 12, max: 15 },
      moderatorStopsListeningAfterMinutes: 15,
      parts: ORAL_PARTS,
      conductedInTargetLanguage: true,
      scheduledInFinalYear: true,
      audioRecorded: true,
      source: guideParaphrase(50, 53),
    },
    // "External assessment (3 hours 30 minutes)" = 1 h 30 + 2 h (p.30).
    source: guideParaphrase(30),
  },
};

/** Component weights in a fixed order, for summaries. The sum (100) is checked by tests. */
export function componentWeights(level: Level): Record<ComponentId, number> {
  const a = ASSESSMENT[level];
  return { paper1: a.paper1.weightPercent, paper2: a.paper2.weightPercent, individualOral: a.individualOral.weightPercent };
}

/** The guide's one-line summaries of each component, verbatim from the assessment outlines. */
export const OUTLINE_SUMMARY = {
  SL: {
    paper1:
      'One writing task of 250–400 words from a choice of three, each from a different theme, choosing a text type from among those listed in the examination instructions.',
    paper2: 'Comprehension exercises on three audio passages and three written texts, drawn from all five themes.',
    individualOral:
      'A conversation with the teacher, based on a visual stimulus, followed by discussion based on an additional theme.',
    source: guide(29),
  },
  HL: {
    paper1:
      'One writing task of 450–600 words from a choice of three, each from a different theme, choosing a text type from among those listed in the examination instructions.',
    paper2: 'Comprehension exercises on three audio passages and three written texts, drawn from all five themes.',
    individualOral:
      'A conversation with the teacher, based on an extract from one of the literary works studied in class, followed by discussion based on one or more of the themes from the syllabus.',
    source: guide(30),
  },
} as const;

/** Rules stated for both papers. */
export const EXAM_RULES = {
  noDictionaries:
    'Students are not allowed to use dictionaries and other reference materials during the examinations for paper 1 and paper 2.',
  paper1NoFactualKnowledge:
    'Students’ factual knowledge of topics within the themes will not be tested; however, it can be used to support any ideas that the student wishes to communicate.',
  paper2TargetLanguage: 'All audio and written passages are in the target language and all answers must be provided in the target language.',
  paper2Accents:
    'Linguistic variation and regional accents appearing in texts used for external assessment are intended to reflect this expectation while also being comprehensible to the students.',
  paper1HlDemand:
    'the nature of the tasks set will require more complex language and structures, as well as demanding higher-order thinking skills such as analysis, evaluation, synthesis and interpretation.',
  source: guide(31, 36),
} as const;

// ── Paper 2 listening: item formats and marking (May 2025 French B papers) ──────────────────────
// Paraphrased FORMAT facts only. The papers' licence forbids use by app developers, so no passage,
// question, option, answer or transcript from them may enter the repository (spec `ibdp §6`).

export type ListeningItemFormat =
  | 'short-answer'
  | 'who-says-what'
  | 'multiple-choice-abc'
  | 'choose-n-true-statements'
  | 'gap-fill-max-three-words';

export interface ListeningItemFormatSpec {
  id: ListeningItemFormat;
  description: string;
  /** Levels whose May 2025 paper used it. */
  seenIn: readonly Level[];
  source: SourceRef;
}

export const LISTENING_ITEM_FORMATS: readonly ListeningItemFormatSpec[] = [
  {
    id: 'short-answer',
    description: 'Open question answered in a few French words (1 mark each).',
    seenIn: ['SL', 'HL'],
    source: doc('french-b-sl-p2-listening-m25', 3, 'paraphrase'),
  },
  {
    id: 'who-says-what',
    description: 'For each statement, tick which speaker said or thinks it: speaker 1, speaker 2, or both (1 mark each).',
    seenIn: ['SL', 'HL'],
    source: doc('french-b-sl-p2-listening-m25', 5, 'paraphrase'),
  },
  {
    id: 'multiple-choice-abc',
    description: 'Complete a sentence by choosing one of three options A–C (1 mark each).',
    seenIn: ['SL', 'HL'],
    source: doc('french-b-sl-p2-listening-m25', 7, 'paraphrase'),
  },
  {
    id: 'choose-n-true-statements',
    description: 'Choose the five true statements from a list of ten (one 5-mark question).',
    seenIn: ['SL', 'HL'],
    source: doc('french-b-sl-p2-listening-m25', 8, 'paraphrase'),
  },
  {
    id: 'gap-fill-max-three-words',
    description: 'Fill the gaps in a note or summary with at most three words each, taken from the audio (1 mark each).',
    seenIn: ['HL'],
    source: doc('french-b-hl-p2-listening-m25', 3, 'paraphrase'),
  },
];

/**
 * How listening answers are marked (May 2025 SL markscheme, general instructions and notes, paraphrased).
 * The rules an automatic Paper 2 checker must implement.
 */
export const LISTENING_MARKING_RULES = {
  rules: [
    'A written answer earns no mark if it is incomplete, or if it adds information that is irrelevant or shifts the focus of the answer; other words with the same meaning as the expected answer are accepted.',
    'Spelling and grammar mistakes are accepted if they do not change the meaning — except in gap-fill items, where the answer must fit the gap grammatically.',
    'Any spelling that reads phonetically as the right French word is accepted; only words spelled in French count.',
    'A longer answer is accepted if it keeps the expected meaning and stays comprehensible and relevant to the question.',
    'For option items, if two answers are given (one in the box, one outside), only the one in the box is marked.',
    'Words in brackets in a markscheme answer are optional; alternatives are separated by a slash.',
  ],
  // General instructions p.3; the phonetic-spelling and longer-answer notes follow the Texte C table (p.6).
  source: doc('french-b-sl-p2-listening-m25-ms', 3, 'paraphrase'),
} as const;
