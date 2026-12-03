export type SpellingCategoryId = 'accents' | 'consonants' | 'silent' | 'homophones';

export interface SpellingCategory {
  id: SpellingCategoryId;
  title: string;
  frTitle: string;
  description: string;
}

export interface SpellingContrastRow {
  leftForm: string;
  leftIpa: string;
  leftExample: string;
  leftMeaning: string;
  rightForm: string;
  rightIpa: string;
  rightExample: string;
  rightMeaning: string;
  note?: string;
}

export interface SpellingTrap {
  wrongOrTrap: string;
  correction: string;
  why: string;
}

export interface SpellingDrillQuestion {
  id: string;
  prompt: string;
  promptEn?: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
}

export interface SpellingRule {
  slug: string;
  title: string;
  frTitle: string;
  category: SpellingCategoryId;
  pattern: string;
  summary: string;
  explanation: string;
  contrasts: readonly SpellingContrastRow[];
  traps: readonly SpellingTrap[];
  drill: readonly SpellingDrillQuestion[];
  relatedSlugs: readonly string[];
}
