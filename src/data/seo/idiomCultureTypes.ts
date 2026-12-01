/** Hand-written public library content: idioms and culture pages (not exam bank). */

export type IdiomRegister = 'standard' | 'slang' | 'verlan';

export interface IdiomPage {
  slug: string;
  title: string;
  /** The idiom as learners should say it. */
  phraseFr: string;
  phraseEn: string;
  literalEn: string;
  meaningEn: string;
  register: IdiomRegister;
  /** Emoji or short label for a simple inline illustration (no image pipeline). */
  illustration: string;
  origin: string;
  inContext: { fr: string; en: string };
  related: readonly string[];
}

export interface CultureSection {
  heading: string;
  body: string;
  /** Optional French examples rendered with lang="fr". */
  examples?: readonly { fr: string; en: string }[];
}

export interface CulturePage {
  slug: string;
  title: string;
  frTitle: string;
  intro: string;
  illustration: string;
  sections: readonly CultureSection[];
  related: readonly string[];
}