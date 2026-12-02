/**
 * The five conceptual understandings of language (LB2020 guide p.24) — the "why and how" that
 * Paper 1 criterion C rewards (text type, register, tone and conventions fitting audience, context
 * and purpose). Spec `ibdp §3.3`.
 *
 * The guide is explicit that the stimulus questions "are not questions for examination papers"
 * (p.24): use them for teaching moments, never as mock-exam prompts.
 */

import { guide, type SourceRef } from './sources';

export type ConceptId = 'audience' | 'context' | 'purpose' | 'meaning' | 'variation';

export interface Concept {
  id: ConceptId;
  name: string;
  understanding: string;
  stimulusQuestions: readonly string[];
  source: SourceRef;
}

export const CONCEPTS: readonly Concept[] = [
  {
    id: 'audience',
    name: 'Audience',
    understanding: 'Students understand that language should be appropriate for the person(s) with whom one is communicating.',
    stimulusQuestions: [
      'How can the perceived needs and interests, or previous knowledge, of the recipients of a text influence its production?',
      'How would the language used in a given text need to change if the same basic message needed to be communicated to a different audience?',
    ],
    source: guide(24),
  },
  {
    id: 'context',
    name: 'Context',
    understanding: 'Students understand that language should be appropriate to the situation in which one is communicating.',
    stimulusQuestions: [
      'How does the situation or setting influence the production or reception of a text?',
      'How is the relationship between the producer and the recipient(s) of a text (or the relationship of interlocutors in a conversation) reflected in language use?',
    ],
    source: guide(24),
  },
  {
    id: 'purpose',
    name: 'Purpose',
    understanding:
      'Students understand that language should be appropriate to achieve a desired intention, goal or result when communicating.',
    stimulusQuestions: [
      'When I read or listen to a text, what helps me to understand the intention of the person who produced the text?',
      'When I need to communicate for a specific reason, how do I plan my message and language use in order to achieve my goal?',
    ],
    source: guide(24),
  },
  {
    id: 'meaning',
    name: 'Meaning',
    understanding: 'Students understand that language is used in a range of ways to communicate a message.',
    stimulusQuestions: [
      'How are literal and figurative (non-literal) language used by producers of texts to create desired effects?',
      'What does the producer of a text do to make the message clear (or, on the contrary, to make it ambiguous) when there is no opportunity for the recipient(s) to reply to the text?',
    ],
    source: guide(24),
  },
  {
    id: 'variation',
    name: 'Variation',
    understanding:
      'Students understand that differences exist within a given language, and that speakers of a given language are generally able to understand each other.',
    stimulusQuestions: [
      'How or why does a language change over time, across geographical boundaries or from one social or cultural group to another?',
      'What does it mean to say that aspects of a text are “lost in translation” from one language to another?',
    ],
    source: guide(24),
  },
];

/** Paper 1 is where these concepts are assessed in writing (pp.31, 36). */
export const CONCEPTS_IN_PAPER1 = {
  text: 'students need to show, through their use of text type, register and style, that they understand the concepts of audience, context, purpose, meaning and variation, and can apply them to their written language.',
  source: guide(31),
} as const;
