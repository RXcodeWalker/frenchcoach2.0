/**
 * Text categories and example text types (LB2020 guide pp.20–22). Spec `ibdp §3.4`.
 *
 * The table is "neither prescriptive nor exhaustive" (p.21), and Paper 1 offers text types "from
 * among those listed in the examination instructions" (p.29) — that is, per task, per paper. So
 * this list is NOT "the Paper 1 text types": which types a Paper 1 task offers is set by each paper.
 * The same type can sit in two categories (blog, email): the category, not the label, sets the
 * register and audience.
 *
 * The conventions of each text type (layout, salutations, headline, register markers in French)
 * are not in the guide. They are app-authored content that does not exist yet (`ibdp §11`).
 */

import { guide, type SourceRef } from './sources';

export type TextCategoryId = 'personal' | 'professional' | 'mass-media';

export interface TextCategory {
  id: TextCategoryId;
  name: string;
  description: readonly string[];
  /** The example text types in this category's column, in the guide's order. */
  examples: readonly string[];
  source: SourceRef;
}

export const TEXT_CATEGORIES: readonly TextCategory[] = [
  {
    id: 'personal',
    name: 'Personal texts',
    description: [
      'Personal texts are shared by the person creating the message and an audience who may be family members, friends or groups with a common interest; a personal text may also be directed to oneself.',
      'Personal texts tend to be characterized by attention to the everyday interests or the affective needs of individuals rather than the analysis of information.',
      'Personal texts have a variety of functions including, but not limited to, describing, narrating, entertaining, recommending and persuading.',
      'The level of formality in the register of these texts will vary according to the linguistic and sociocultural norms of the target language.',
    ],
    examples: ['Blog', 'Diary', 'Email', 'Personal letter', 'Social media posting/chat room'],
    source: guide(21, 22),
  },
  {
    id: 'professional',
    name: 'Professional texts',
    description: [
      'Professional texts are created for an intended audience in contexts where no personal relationship is assumed between the producer of the text and the recipient(s); however, the producer of the text can assume that the recipient(s) will have an interest in receiving and understanding the message.',
      'Professional texts tend to be characterized by attention to the cognitive needs of individuals, the transfer of knowledge and the logical presentation of information; these texts employ clear, factual language and a formal register.',
      'Professional texts have a variety of functions including, but not limited to, informing, instructing, explaining, analysing, convincing, interpreting and evaluating.',
    ],
    examples: ['Blog', 'Email', 'Essay', 'Formal letter', 'Proposal', 'Questionnaire', 'Report', 'Set of instructions', 'Survey'],
    source: guide(21, 22),
  },
  {
    id: 'mass-media',
    name: 'Mass media texts',
    description: [
      'Mass media texts are created for distribution to a large audience that is targeted because of an interest that, at least initially, lies primarily with the producer of the text, since the person or entity responsible for a mass media text has no way of knowing exactly who will take the time and interest to understand the message or who will ignore it.',
      'Mass media texts tend to be characterized by the need of the producer of the text to project authority, desirability or exclusivity, and the conscious choice of a particular medium or technology that is appropriate to reach the targeted audience.',
      'The level of formality in the register of these texts will vary according to the linguistic and sociocultural norms of the target language.',
    ],
    examples: [
      'Advertisement',
      'Article (newspaper, magazine)',
      'Blog',
      'Brochure',
      'Film',
      'Interview',
      'Leaflet',
      'Literature',
      'News report',
      'Opinion column/editorial',
      'Pamphlet',
      'Podcast',
      'Poster',
      'Public commentary (editorial/readers’ letters)',
      'Radio programme',
      'Review',
      'Speech',
      'Travel guide',
      'Web page',
    ],
    source: guide(21, 22),
  },
];

export const TEXT_TYPES_STATUS = {
  notPrescriptive:
    'The categories are described below, and the table that follows provides examples of text types for each category. The examples shown are neither prescriptive nor exhaustive.',
  guidingPrinciple:
    'by focusing their attention on the ways in which good communicators consider the audience, context and purpose of what they want to say or write in the process of choosing and developing an appropriate text type to convey a message.',
  source: guide(21),
} as const;

/** What counts as a "text" in the course (p.20) — the range a receptive-skills bank should draw on. */
export const TEXT_FORMS = {
  examples: [
    'single and multiple images, with or without written text',
    'non-literary and literary written texts and extracts',
    'broadcast media texts: films, radio and television programmes, and their scripts',
    'oral texts: presentations, debates, interviews, speeches, recorded conversations, and their transcripts',
    'electronic texts that share aspects of the above areas: text messaging, web pages and blogs, social media and video-sharing websites.',
  ],
  source: guide(20),
} as const;
