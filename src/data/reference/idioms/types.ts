export type IdiomRegister = 'idiom' | 'slang' | 'verlan';

export const IDIOM_REGISTER_LABEL: Readonly<Record<IdiomRegister, string>> = {
  idiom: 'Classic Idiom',
  slang: 'Everyday Slang',
  verlan: 'Verlan',
};

export const IDIOM_REGISTER_FR: Readonly<Record<IdiomRegister, string>> = {
  idiom: 'Expression idiomatique',
  slang: 'Argot courant',
  verlan: 'Verlan',
};

export interface IdiomDialogueLine {
  speaker: string;
  fr: string;
  en: string;
  /** Subtle pitch shift (0.92–1.12) to distinguish speakers during audio playback. */
  pitch?: number;
}

export interface IdiomEntry {
  /** URL segment: /idioms/<slug>. */
  slug: string;
  /** French expression as learners encounter it. */
  expression: string;
  /** Classification tag. */
  register: IdiomRegister;
  /** For verlan entries, the original standard French word before syllable inversion. */
  verlanSource?: string;
  /** Word-for-word literal meaning in English (or syllable-swap note for verlan). */
  literal: string;
  /** What it actually means in English. */
  meaning: string;
  /** Practical guidance on tone, audience, and grammar patterns. */
  usageNote: string;
  /** Origin story / etymology (2–4 sentences). */
  origin: string;
  /** Short realistic dialogue demonstrating the expression in context. */
  dialogue: readonly IdiomDialogueLine[];
  /** Slugs of 3 related entries. */
  related: readonly string[];
  /** Thematic tags for browsing. */
  tags: readonly string[];
}
