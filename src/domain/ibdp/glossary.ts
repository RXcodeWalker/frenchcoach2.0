/**
 * Command terms and subject-specific terms (LB2020 guide pp.62–65). Spec `ibdp §3.6`.
 * Command terms carry the assessment objectives (`course.ts`) they relate to.
 */

import type { AssessmentObjectiveId } from './course';
import { guide, type SourceRef } from './sources';

export interface CommandTerm {
  id: string;
  term: string;
  objectives: readonly AssessmentObjectiveId[];
  definition: string;
  source: SourceRef;
}

export const COMMAND_TERMS: readonly CommandTerm[] = [
  { id: 'analyse', term: 'Analyse', objectives: [5], definition: 'Break down in order to bring out the essential elements or structure.', source: guide(62) },
  {
    id: 'demonstrate',
    term: 'Demonstrate',
    objectives: [1, 2, 3, 5],
    definition: 'Make clear by reasoning or evidence, illustrating with examples or practical application.',
    source: guide(62),
  },
  { id: 'describe', term: 'Describe', objectives: [1, 2, 3], definition: 'Give a detailed account.', source: guide(62) },
  {
    id: 'discuss',
    term: 'Discuss',
    objectives: [3, 4, 5],
    definition:
      'Offer a considered and balanced review that includes a range of arguments, factors or hypotheses. Opinions or conclusions should be presented clearly and supported by appropriate evidence.',
    source: guide(62),
  },
  { id: 'evaluate', term: 'Evaluate', objectives: [5], definition: 'Make an appraisal by weighing up the strengths and limitations.', source: guide(62) },
  {
    id: 'examine',
    term: 'Examine',
    objectives: [5],
    definition: 'Consider an argument or concept in a way that uncovers the assumptions and interrelationships of the issue.',
    source: guide(62),
  },
  { id: 'explain', term: 'Explain', objectives: [2, 3, 4, 5], definition: 'Give a detailed account including reasons or causes.', source: guide(62) },
  { id: 'identify', term: 'Identify', objectives: [2, 3, 5], definition: 'Provide an answer from a number of possibilities.', source: guide(62) },
  { id: 'outline', term: 'Outline', objectives: [3, 4], definition: 'Give a brief account or summary.', source: guide(62) },
  {
    id: 'present',
    term: 'Present',
    objectives: [1, 2, 3, 4, 5],
    definition: 'Offer for display, observation, examination or consideration.',
    source: guide(62),
  },
  {
    id: 'state',
    term: 'State',
    objectives: [3, 4],
    definition: 'Give a specific name, value or other brief answer without explanation or calculation.',
    source: guide(62),
  },
];

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: readonly string[];
  source: SourceRef;
}

export const GLOSSARY: readonly GlossaryTerm[] = [
  {
    id: 'authentic-text',
    term: 'Authentic text',
    definition: [
      'An authentic text may be an audio, visual, audio-visual or written text. It has three definitions.',
      'It may come from an original target language source, such as a public transport announcement or a television interview, and may be used in its unaltered state provided the speed, language and ambient noise do not prevent a language acquisition student from accessing the material.',
      'It may be an original text that has been modified (footnoted, some changes to vocabulary, slowed down, and so on) to assist students with access to the content.',
      'Alternatively, an authentic item may be one that has been created in the target language but is based on an authentic scenario, particularly for beginning language learners and specifically for the purposes of language acquisition instruction and assessment.',
    ],
    source: guide(64),
  },
  {
    id: 'literary-text',
    term: 'Literary text',
    definition: [
      'An extract from a complete literary work, for example, a scene from a play, several paragraphs from a novel or a single poem from a larger collection.',
    ],
    source: guide(64),
  },
  {
    id: 'literary-work',
    term: 'Literary work',
    definition: [
      'Complete works of prose fiction, prose non-fiction, poetry and drama, originally written in the target language. Simplified or abridged versions of literary works are not considered to fulfill the requirement of the definition “literary work” for the purpose of this guide.',
    ],
    source: guide(64),
  },
  {
    id: 'visual-stimulus',
    term: 'Visual stimulus',
    definition: [
      'For the purpose of the language B SL individual oral assessment, a “visual stimulus” may be a photo, a poster, an illustration or an advertisement.',
    ],
    source: guide(64),
  },
  {
    id: 'visual-text',
    term: 'Visual text',
    definition: [
      'Visual texts are texts that are created using images such as posters, book covers, illustrations and photos. At their simplest, a visual text is a single image that conveys ideas and information. It may also contain added language to enrich the message.',
      'For the purpose of the language B SL individual oral assessment, a visual stimulus containing plenty of visual text is an image that has ample detail and action, and is a rich source of material for the student to talk about.',
    ],
    source: guide(65),
  },
];
