export type AbbreviationCategory = 'acronym' | 'texting' | 'clipped';

export type AbbreviationRegister = 'formal' | 'everyday' | 'casual' | 'texting';

export const ABBREVIATION_CATEGORY_LABEL: Readonly<Record<AbbreviationCategory, string>> = {
  acronym: 'Everyday Acronyms & Institutions',
  texting: 'Texting, Chat & Internet Slang',
  clipped: 'Spoken Clipped Words (Apocopes)',
};

export const ABBREVIATION_CATEGORY_SHORT: Readonly<Record<AbbreviationCategory, string>> = {
  acronym: 'Acronyms & Institutions',
  texting: 'Texting & Chat',
  clipped: 'Spoken Clipped Words',
};

export const ABBREVIATION_CATEGORY_FR: Readonly<Record<AbbreviationCategory, string>> = {
  acronym: 'Sigles et acronymes',
  texting: 'Langage SMS et argot en ligne',
  clipped: 'Apocopes du français parlé',
};

export const ABBREVIATION_REGISTER_LABEL: Readonly<Record<AbbreviationRegister, string>> = {
  formal: 'Formal',
  everyday: 'Everyday',
  casual: 'Casual',
  texting: 'Texting',
};

export interface AbbreviationExample {
  fr: string;
  en: string;
  note?: string;
}

export interface AbbreviationEntry {
  /** URL segment: /abbreviations/<slug>. */
  slug: string;
  /** Shortened form, acronym, or clipped word as learners encounter it. */
  shortForm: string;
  /** Full French expansion or original unclipped word. */
  fullForm: string;
  /** Standard or formal French equivalent to use in essays, emails, or formal speech. */
  formalEquivalent: string;
  /** Clear English meaning. */
  englishMeaning: string;
  /** Classification category. */
  category: AbbreviationCategory;
  /** Tone / appropriateness badge. */
  register: AbbreviationRegister;
  /** How French speakers actually pronounce the shortcut aloud. */
  pronunciationTip: string;
  /** Practical guidance on usage, register, and common learner pitfalls. */
  usageNote: string;
  /** Specific trap or mistake learners should avoid. */
  pitfall: string;
  /** 2–3 realistic French examples with English translations. */
  examples: readonly AbbreviationExample[];
  /** Slugs of 2–3 related entries. */
  related: readonly string[];
  /** Thematic tags for browsing and search. */
  tags: readonly string[];
}
