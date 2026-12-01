export type WordGender = 'm' | 'f' | 'mpl' | 'fpl' | 'inv' | 'verb' | 'adj';

export interface SpeakingPrompt {
  fr: string;
  en: string;
}

export interface VocabWord {
  id: string;
  fr: string;
  article?: string;
  gender: WordGender;
  en: string;
  ipa: string;
  hint: string;
  exampleFr: string;
  exampleEn: string;
  speakingQuestions: readonly SpeakingPrompt[];
}

export interface VocabTopic {
  slug: string;
  title: string;
  frTitle: string;
  learnKey: string;
  igcseArea: string;
  description: string;
  intro: string;
  related: readonly string[];
  words: readonly VocabWord[];
}

export const GENDER_META: Record<WordGender, { short: string; label: string }> = {
  m: { short: 'm', label: 'Masculine noun' },
  f: { short: 'f', label: 'Feminine noun' },
  mpl: { short: 'mpl', label: 'Masculine plural noun' },
  fpl: { short: 'fpl', label: 'Feminine plural noun' },
  inv: { short: 'inv', label: 'Invariable / expression' },
  verb: { short: 'verb', label: 'Verb' },
  adj: { short: 'adj', label: 'Adjective' },
};

export const WORD_GENDERS: readonly WordGender[] = ['m', 'f', 'mpl', 'fpl', 'inv', 'verb', 'adj'];
