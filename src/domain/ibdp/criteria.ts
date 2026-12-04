/**
 * Assessment criteria and markbands, edition LB2020 — verbatim (guide pp.27–28, 33–35, 37–39,
 * 41–42, 46–49, 54–56). Data only, no marking logic. Spec `ibdp §5`, `ibdp §7`, `ibdp §8`.
 *
 * Bands are listed lowest first (0 → max). SL and HL share criterion names and maxima but NOT all
 * descriptors: Paper 1 criterion A and oral criteria A and B1 differ by level — always read the
 * level's own table, never the other level's.
 */

import type { Level } from './course';
import { guide, unsourced, type SourceRef } from './sources';

export type CriterionId = 'A' | 'B' | 'C' | 'B1' | 'B2';

export interface Markband {
  min: number;
  max: number;
  descriptor: readonly string[];
}

export interface Criterion {
  id: CriterionId;
  name: string;
  question: string;
  guidingQuestions: readonly string[];
  maxMarks: number;
  bands: readonly Markband[];
  source: SourceRef;
}

const NOT_REACHED = 'The work does not reach a standard described by the descriptors below.';
const zeroBand = (): Markband => ({ min: 0, max: 0, descriptor: [NOT_REACHED] });

// ── Paper 1 (writing) ────────────────────────────────────────────────────────

const PAPER1_A_QUESTIONS = [
  'To what extent is the vocabulary appropriate and varied?',
  'To what extent are the grammatical structures varied?',
  'To what extent does the accuracy of the language contribute to effective communication?',
] as const;

const PAPER1_B: (page: number) => Criterion = (page) => ({
  id: 'B',
  name: 'Message',
  question: 'To what extent does the candidate fulfill the task?',
  guidingQuestions: [
    'How relevant are the ideas to the task?',
    'To what extent are ideas developed?',
    'To what extent do the clarity and organization of ideas contribute to the successful delivery of the message?',
  ],
  maxMarks: 12,
  bands: [
    zeroBand(),
    {
      min: 1,
      max: 3,
      descriptor: [
        'The task is partially fulfilled.',
        'Few ideas are relevant to the task.',
        'Ideas are stated, but with no development.',
        'Ideas are not clearly presented and do not follow a logical structure, making the message difficult to determine.',
      ],
    },
    {
      min: 4,
      max: 6,
      descriptor: [
        'The task is generally fulfilled.',
        'Some ideas are relevant to the task.',
        'Ideas are outlined, but are not fully developed.',
        'Ideas are generally clearly presented and the response is generally structured in a logical manner, leading to a mostly successful delivery of the message.',
      ],
    },
    {
      min: 7,
      max: 9,
      descriptor: [
        'The task is fulfilled.',
        'Most ideas are relevant to the task.',
        'Ideas are developed well, with some detail and examples.',
        'Ideas are clearly presented and the response is structured in a logical manner, supporting the delivery of the message.',
      ],
    },
    {
      min: 10,
      max: 12,
      descriptor: [
        'The task is fulfilled effectively.',
        'Ideas are relevant to the task.',
        'Ideas are fully developed, providing details and relevant examples.',
        'Ideas are clearly presented and the response is structured in a logical and coherent manner that supports the delivery of the message.',
      ],
    },
  ],
  source: guide(page),
});

const PAPER1_C: (page: number) => Criterion = (page) => ({
  id: 'C',
  name: 'Conceptual understanding',
  question: 'To what extent does the candidate demonstrate conceptual understanding?',
  guidingQuestions: [
    'To what extent is the choice of text type appropriate to the task?',
    'To what extent are register and tone appropriate to the context, purpose and audience of the task?',
    'To what extent does the response incorporate the conventions of the chosen text type?',
  ],
  maxMarks: 6,
  bands: [
    zeroBand(),
    {
      min: 1,
      max: 2,
      descriptor: [
        'Conceptual understanding is limited.',
        'The choice of text type is generally inappropriate to the context, purpose or audience.',
        'The register and tone are inappropriate to the context, purpose and audience of the task.',
        'The response incorporates limited recognizable conventions of the chosen text type.',
      ],
    },
    {
      min: 3,
      max: 4,
      descriptor: [
        'Conceptual understanding is mostly demonstrated.',
        'The choice of text type is generally appropriate to the context, purpose and audience.',
        'The register and tone, while occasionally appropriate to the context, purpose and audience of the task, fluctuate throughout the response.',
        'The response incorporates some conventions of the chosen text type.',
      ],
    },
    {
      min: 5,
      max: 6,
      descriptor: [
        'Conceptual understanding is fully demonstrated.',
        'The choice of text type is appropriate to the context, purpose and audience.',
        'The register and tone are appropriate to the context, purpose and audience of the task.',
        'The response fully incorporates the conventions of the chosen text type.',
      ],
    },
  ],
  source: guide(page),
});

export const PAPER1_CRITERIA: Record<Level, readonly [Criterion, Criterion, Criterion]> = {
  SL: [
    {
      id: 'A',
      name: 'Language',
      question: 'How successfully does the candidate command written language?',
      guidingQuestions: PAPER1_A_QUESTIONS,
      maxMarks: 12,
      bands: [
        zeroBand(),
        {
          min: 1,
          max: 3,
          descriptor: [
            'Command of the language is limited.',
            'Vocabulary is sometimes appropriate to the task.',
            'Basic grammatical structures are used.',
            'Language contains errors in basic structures. Errors interfere with communication.',
          ],
        },
        {
          min: 4,
          max: 6,
          descriptor: [
            'Command of the language is partially effective.',
            'Vocabulary is appropriate to the task.',
            'Some basic grammatical structures are used, with some attempts to use more complex structures.',
            'Language is mostly accurate for basic structures, but errors occur in more complex structures. Errors at times interfere with communication.',
          ],
        },
        {
          min: 7,
          max: 9,
          descriptor: [
            'Command of the language is effective and mostly accurate.',
            'Vocabulary is appropriate to the task, and varied.',
            'A variety of basic and more complex grammatical structures is used.',
            'Language is mostly accurate. Occasional errors in basic and in complex grammatical structures do not interfere with communication.',
          ],
        },
        {
          min: 10,
          max: 12,
          descriptor: [
            'Command of the language is mostly accurate and very effective.',
            'Vocabulary is appropriate to the task, and varied, including the use of idiomatic expressions.',
            'A variety of basic and more complex grammatical structures is used effectively.',
            'Language is mostly accurate. Minor errors in more complex grammatical structures do not interfere with communication.',
          ],
        },
      ],
      source: guide(33),
    },
    PAPER1_B(34),
    PAPER1_C(35),
  ],
  HL: [
    {
      id: 'A',
      name: 'Language',
      question: 'How successfully does the candidate command written language?',
      guidingQuestions: PAPER1_A_QUESTIONS,
      maxMarks: 12,
      bands: [
        zeroBand(),
        {
          min: 1,
          max: 3,
          descriptor: [
            'Command of the language is limited.',
            'Vocabulary is sometimes appropriate to the task.',
            'Some basic grammatical structures are used, with some attempts to use more complex structures.',
            'Language contains errors in both basic and more complex structures. Errors interfere with communication.',
          ],
        },
        {
          min: 4,
          max: 6,
          descriptor: [
            'Command of the language is partially effective.',
            'Vocabulary is generally appropriate to the task and varied.',
            'A variety of basic and some more complex grammatical structures is used.',
            'Language is mostly accurate for basic structures, but errors occur in more complex structures. Errors at times interfere with communication.',
          ],
        },
        {
          min: 7,
          max: 9,
          descriptor: [
            'Command of the language is effective and mostly accurate.',
            'Vocabulary is appropriate to the task, and varied, including the use of idiomatic expressions.',
            'A variety of basic and more complex grammatical structures is used effectively.',
            'Language is mostly accurate. Occasional errors in basic and in complex grammatical structures do not interfere with communication.',
          ],
        },
        {
          min: 10,
          max: 12,
          descriptor: [
            'Command of the language is mostly accurate and very effective.',
            'Vocabulary is appropriate to the task, and nuanced and varied in a manner that enhances the message, including the purposeful use of idiomatic expressions.',
            'A variety of basic and more complex grammatical structures is used selectively in order to enhance communication.',
            'Language is mostly accurate. Minor errors in more complex grammatical structures do not interfere with communication.',
          ],
        },
      ],
      source: guide(37),
    },
    PAPER1_B(38),
    PAPER1_C(39),
  ],
};

/** Printed under criterion C at both levels: ignoring context, purpose and audience can zero B and C. */
export const PAPER1_CONTEXT_NOTE = {
  text: 'A response that ignores context, purpose and audience may receive marks of 0 for criteria B and C, even if the response has received a high mark for criterion A.',
  source: guide(35),
} as const;

// ── Individual oral (internal assessment) ───────────────────────────────────

const ORAL_A_QUESTIONS = [
  'To what extent is the vocabulary appropriate and varied?',
  'To what extent are the grammatical structures varied?',
  'To what extent does the accuracy of the language contribute to effective communication?',
  'To what extent do pronunciation and intonation affect communication?',
] as const;

const ORAL_B2: (page: number) => Criterion = (page) => ({
  id: 'B2',
  name: 'Message—conversation',
  question: 'How relevant are the ideas in the conversation?',
  guidingQuestions: [
    'How appropriately and thoroughly does the candidate respond to the questions in the conversation?',
    'To what depth are the questions answered?',
  ],
  maxMarks: 6,
  bands: [
    zeroBand(),
    {
      min: 1,
      max: 2,
      descriptor: [
        'The candidate consistently struggles to address the questions.',
        'Some responses are appropriate and are rarely developed.',
        'Responses are limited in scope and depth.',
      ],
    },
    {
      min: 3,
      max: 4,
      descriptor: [
        'The candidate’s responses are mostly relevant to the questions.',
        'Most responses are appropriate and some are developed.',
        'Responses are mostly broad in scope and depth.',
      ],
    },
    {
      min: 5,
      max: 6,
      descriptor: [
        'The candidate’s responses are consistently relevant to the questions and show some development.',
        'Responses are consistently appropriate and developed.',
        'Responses are broad in scope and depth, including personal interpretations and/or attempts to engage the interlocutor.',
      ],
    },
  ],
  source: guide(page),
});

const ORAL_C: (page: number) => Criterion = (page) => ({
  id: 'C',
  name: 'Interactive skills—communication',
  question: 'To what extent does the candidate understand and interact?',
  guidingQuestions: ['How well can the candidate express ideas?', 'How well can the candidate maintain a conversation?'],
  maxMarks: 6,
  bands: [
    zeroBand(),
    {
      min: 1,
      max: 2,
      descriptor: [
        'Comprehension and interaction are limited.',
        'The candidate provides limited responses in the target language.',
        'Participation is limited. Most questions must be repeated and/or rephrased.',
      ],
    },
    {
      min: 3,
      max: 4,
      descriptor: [
        'Comprehension and interaction are mostly sustained.',
        'The candidate provides responses in the target language and mostly demonstrates comprehension.',
        'Participation is mostly sustained.',
      ],
    },
    {
      min: 5,
      max: 6,
      descriptor: [
        'Comprehension and interaction are consistently sustained.',
        'The candidate provides responses in the target language and demonstrates comprehension.',
        'Participation is sustained with some independent contributions.',
      ],
    },
  ],
  source: guide(page),
});

export const ORAL_CRITERIA: Record<Level, readonly [Criterion, Criterion, Criterion, Criterion]> = {
  SL: [
    {
      id: 'A',
      name: 'Language',
      question: 'How successfully does the candidate command spoken language?',
      guidingQuestions: ORAL_A_QUESTIONS,
      maxMarks: 12,
      bands: [
        zeroBand(),
        {
          min: 1,
          max: 3,
          descriptor: [
            'Command of the language is limited.',
            'Vocabulary is sometimes appropriate to the task.',
            'Basic grammatical structures are used.',
            'Language contains errors in basic structures. Errors interfere with communication.',
            'Pronunciation and intonation are influenced by other language(s). Mispronunciations are recurrent and interfere with communication.',
          ],
        },
        {
          min: 4,
          max: 6,
          descriptor: [
            'Command of the language is partially effective.',
            'Vocabulary is appropriate to the task.',
            'Some basic grammatical structures are used, with some attempts to use more complex structures.',
            'Language is mostly accurate in basic structures, but errors occur in more complex structures. Errors at times interfere with communication.',
            'Pronunciation and intonation are influenced by other language(s), but mispronunciations do not often interfere with communication.',
          ],
        },
        {
          min: 7,
          max: 9,
          descriptor: [
            'Command of the language is effective and mostly accurate.',
            'Vocabulary is appropriate to the task, and varied.',
            'A variety of basic and more complex grammatical structures is used.',
            'Language is mostly accurate. Occasional errors in basic and in complex grammatical structures do not interfere with communication.',
            'Pronunciation and intonation are easy to understand.',
          ],
        },
        {
          min: 10,
          max: 12,
          descriptor: [
            'Command of the language is mostly accurate and very effective.',
            'Vocabulary is appropriate to the task, and varied, including the use of idiomatic expressions.',
            'A variety of basic and more complex grammatical structures is used effectively.',
            'Language is mostly accurate. Minor errors in more complex grammatical structures do not interfere with communication.',
            'Pronunciation and intonation are easy to understand and help to convey meaning.',
          ],
        },
      ],
      source: guide(46, 47),
    },
    {
      id: 'B1',
      name: 'Message—visual stimulus',
      question: 'How relevant are the ideas to the selected stimulus?',
      guidingQuestions: [
        'How well does the candidate engage with the stimulus in the presentation?',
        'How well are the ideas linked to the target culture(s)?',
      ],
      maxMarks: 6,
      bands: [
        zeroBand(),
        {
          min: 1,
          max: 2,
          descriptor: [
            'The presentation is mostly irrelevant to the stimulus.',
            'The presentation is limited to descriptions of the stimulus, or part of it. These descriptions may be incomplete.',
            'The presentation is not clearly linked to the target culture(s).',
          ],
        },
        {
          min: 3,
          max: 4,
          descriptor: [
            'The presentation is mostly relevant to the stimulus.',
            'With a focus on explicit details, the candidate provides descriptions and basic personal interpretations relating to the stimulus.',
            'The presentation is mostly linked to the target culture(s).',
          ],
        },
        {
          min: 5,
          max: 6,
          descriptor: [
            'The presentation is consistently relevant to the stimulus and draws on explicit and implicit details.',
            'The presentation provides both descriptions and personal interpretations relating to the stimulus.',
            'The presentation makes clear links to the target culture(s).',
          ],
        },
      ],
      source: guide(48),
    },
    ORAL_B2(48),
    ORAL_C(49),
  ],
  HL: [
    {
      id: 'A',
      name: 'Language',
      question: 'How successfully does the candidate command spoken language?',
      guidingQuestions: ORAL_A_QUESTIONS,
      maxMarks: 12,
      bands: [
        zeroBand(),
        {
          min: 1,
          max: 3,
          descriptor: [
            'Command of the language is limited.',
            'Vocabulary is sometimes appropriate to the task.',
            'Some basic grammatical structures are used, with some attempts to use more complex structures.',
            'Language contains errors in both basic and more complex structures. Errors interfere with communication.',
            'Pronunciation and intonation are generally clear but sometimes interfere with communication.',
          ],
        },
        {
          min: 4,
          max: 6,
          descriptor: [
            'Command of the language is partially effective.',
            'Vocabulary is generally appropriate to the task, and varied.',
            'A variety of basic and some more complex grammatical structures is used.',
            'Language is mostly accurate for basic structures, but errors occur in more complex structures. Errors at times interfere with communication.',
            'Pronunciation and intonation are generally clear.',
          ],
        },
        {
          min: 7,
          max: 9,
          descriptor: [
            'Command of the language is effective and mostly accurate.',
            'Vocabulary is appropriate to the task, and varied, including the use of idiomatic expressions.',
            'A variety of basic and more complex grammatical structures is used effectively.',
            'Language is mostly accurate. Occasional errors in basic and in complex grammatical structures do not interfere with communication.',
            'Pronunciation and intonation are mostly clear and do not interfere with communication.',
          ],
        },
        {
          min: 10,
          max: 12,
          descriptor: [
            'Command of the language is mostly accurate and very effective.',
            'Vocabulary is appropriate to the task, and nuanced and varied in a manner that enhances the message, including the purposeful use of idiomatic expressions.',
            'A variety of basic and more complex grammatical structures is used selectively in order to enhance communication.',
            'Language is mostly accurate. Minor errors in more complex grammatical structures do not interfere with communication.',
            'Pronunciation and intonation are very clear and enhance communication.',
          ],
        },
      ],
      source: guide(54, 55),
    },
    {
      id: 'B1',
      name: 'Message—literary extract',
      question: 'How relevant are the ideas to the literary extract?',
      guidingQuestions: ['How well does the candidate engage with the literary extract in the presentation?'],
      maxMarks: 6,
      bands: [
        zeroBand(),
        {
          min: 1,
          max: 2,
          descriptor: [
            'The presentation is mostly irrelevant to the literary extract.',
            'The candidate makes superficial use of the extract. Observations and opinions are generalized, simplistic and mostly unsupported.',
          ],
        },
        {
          min: 3,
          max: 4,
          descriptor: [
            'The presentation is mostly relevant to the literary extract.',
            'The candidate makes competent use of the literary extract. Some observations and opinions are developed and supported with reference to the extract.',
          ],
        },
        {
          min: 5,
          max: 6,
          descriptor: [
            'The presentation is consistently relevant to the literary extract and is convincing.',
            'The candidate makes effective use of the extract. Observations and opinions are effectively developed and supported with reference to the extract.',
          ],
        },
      ],
      source: guide(55),
    },
    ORAL_B2(56),
    ORAL_C(56),
  ],
};

// ── How criteria are applied ────────────────────────────────────────────────

/** General DP rules for criteria and markbands (pp.27–28). */
export const MARKING_METHOD = {
  criteria: [
    'Each criterion comprises a set of hierarchically ordered level descriptors. Each level descriptor is worth one or more marks. Each criterion is applied independently using a best-fit model. The maximum marks for each criterion may differ according to the criterion’s importance. The marks awarded for each criterion are added together to give the total mark for the piece of work.',
  ],
  criterionReferenced:
    'The approach to assessment used by the IB is criterion-related, not norm-referenced. This approach to assessment judges students’ work by their performance in relation to identified levels of attainment, and not in relation to the work of other students.',
  paper1:
    'For paper 1, there are three assessment criteria with markbands. Detailed marking notes are used by the examiners in assessing the task.',
  paper2: 'For paper 2, there are markschemes.',
  source: guide(27, 31),
} as const;

/** Best-fit rules the guide gives teachers for the individual oral (pp.41–42) — the rules an AI marker must follow too. */
export const BEST_FIT_RULES = {
  rules: [
    'The same assessment criteria are provided for SL and HL, although the level descriptors for each criterion in each course are designed to reflect the degree of difficulty and complexity expected for that level. Therefore, close attention should be paid to the wording of each level.',
    'The aim is to find, for each criterion, the descriptor that describes the student’s performance most accurately, using the best-fit model. A best-fit approach means that compensation should be made when a piece of work matches different aspects of a criterion across several different levels. The mark awarded should be the one that most fairly reflects the balance of achievement against the criterion. It is not necessary for every single aspect of a level to be met for a corresponding mark to be awarded.',
    'When assessing a student’s work, teachers should read the level descriptors for each criterion until they reach a descriptor that most appropriately describes the standard of the work being assessed. If a piece of work seems to fall between two descriptors, both descriptors should be read again and the one that more appropriately describes the student’s work should be chosen.',
    'Where there are two or more marks available within a level, teachers should award the upper marks if the student’s work demonstrates the qualities described to a great extent and the work is close to matching the descriptors in the level above. Teachers should award the lower marks if the student’s work demonstrates the qualities described to a lesser extent and the work is closer to matching the descriptor in the level below.',
    'Only whole numbers should be recorded; partial marks (fractions and decimals) are not acceptable.',
    'Teachers should not think in terms of a pass or fail boundary, but rather should concentrate on identifying the descriptor that best matches the student’s work for each assessment criterion.',
    'The highest level descriptors do not imply a faultless performance; they should be achievable by a language acquisition student. Teachers should not hesitate to use the extremes of the mark range if they are appropriate descriptions of the work being assessed.',
    'A student who is awarded a mark in a high level in relation to one criterion will not necessarily reach high levels in relation to the other criteria. Similarly, a student who is awarded a mark in a low level for one criterion will also not necessarily be placed in low levels for the other criteria. Teachers should not assume that the overall assessment of the students will produce any particular distribution of marks.',
  ],
  source: guide(41, 42),
} as const;

/** "Fluency" as the guide defines it — not native-likeness, not accuracy (p.64). */
export const FLUENCY_DEFINITION = {
  text: [
    'In language acquisition syllabuses and assessment outlines, the term “fluency” does not mean “to speak like a native speaker”, nor should it be taken as a measure of the accuracy of a student’s language.',
    'In the context of the language B course, “fluency” refers to how well a student can join up language and structures in order to convey their ideas within the parameters of the language learned. Pauses, rephrasing and repetition can all contribute to fluency rather than detracting from it.',
  ],
  source: guide(64),
} as const;

export function paper1Criteria(level: Level): readonly Criterion[] {
  return PAPER1_CRITERIA[level];
}

export function oralCriteria(level: Level): readonly Criterion[] {
  return ORAL_CRITERIA[level];
}

/** The band containing `mark`, or `null` when the mark is outside the criterion's range or not a whole number. */
export function bandForMark(criterion: Criterion, mark: number): Markband | null {
  if (!Number.isInteger(mark)) return null;
  return criterion.bands.find((band) => mark >= band.min && mark <= band.max) ?? null;
}

/** The two criterion-marked components. Paper 2 uses markschemes, not criteria (p.31). */
export type CriteriaComponent = 'oral' | 'paper1';

/**
 * A band's stable key, `<component>.<level>.<criterion>.<bandIndex>` (e.g. `oral.SL.A.2`; index 0 is
 * the "does not reach a standard" band). App-defined, not an IB identifier. It is how the backend
 * names a band without sending descriptor text or a mark (`backend/data/ibdp/criteria.LB2020.json`,
 * generated by `npm run ibdp:export-criteria`; ADR 0020).
 */
export function bandKey(component: CriteriaComponent, level: Level, criterion: CriterionId, bandIndex: number): string {
  return `${component}.${level}.${criterion}.${bandIndex}`;
}

/** The criterion and band a `bandKey` names, or `null` for a key that names no band of this edition. */
export function bandByKey(key: string): { criterion: Criterion; band: Markband; bandIndex: number } | null {
  const match = /^(oral|paper1)\.(SL|HL)\.(A|B|C|B1|B2)\.(\d+)$/.exec(key);
  if (!match) return null;
  const [, component, level, id, index] = match;
  const table = component === 'oral' ? ORAL_CRITERIA : PAPER1_CRITERIA;
  const criterion = table[level as Level].find((c) => c.id === id);
  const bandIndex = Number(index);
  const band = criterion?.bands[bandIndex];
  return criterion && band ? { criterion, band, bandIndex } : null;
}

/**
 * Notes the IB gives Language B examiners beyond the guide, as REPORTED by a secondary source
 * (Gemini Deep Research quoting the IB Instructions for examiners 2026, which could not be opened
 * here). Unverified: an AI marker may use them as hints, never as a rule that moves a mark, until
 * they are confirmed and re-cited (`examiner-instructions-2026`). Spec `ibdp §8`.
 */
export const REPORTED_EXAMINER_NOTES = {
  paper1WordLimit:
    'No mark penalty for writing outside the word range; a response well below the minimum is unlikely to fulfil the task and so likely to score low (reported quote: "There are no mark penalties for work falling outside the word limit").',
  paper1TextType:
    'A response that does not use an appropriate text type from those listed, or its conventions, cannot earn the marks for text type and conventions (paper-specific marking notes).',
  paper1NotPerfection: 'Criterion A does not expect linguistic perfection.',
  oralBookReview:
    'HL: a presentation that treats the work generically or as a "book review" instead of engaging with the extract is capped at 2 out of 6 for criterion B1.',
  oralIdiomatic: '"Idiomatic expressions" is read broadly as natural flow of language, not memorised idioms.',
  oralNoPenalty: [
    'Departing from the suggested order of the SL presentation is not penalised.',
    'Regional or national varieties of the language are not penalised.',
    'No literary criticism (Group 1 style analysis) is expected.',
  ],
  paper2: [
    'Answers taken from outside the lines or paragraph a question points to earn no mark.',
    'True/false items need both the judgement and a justification quoted from the text; a paraphrase is not accepted.',
    'Sentence completions must connect grammatically with the stem.',
    'Two answers in one option box earn nothing unless both are correct; two ticks in one matching row earn nothing.',
  ],
  source: unsourced('examiner-instructions-2026'),
} as const;
