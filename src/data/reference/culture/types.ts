export type CulturePillarId =
  | 'food'
  | 'festivals'
  | 'music-cinema'
  | 'regions'
  | 'francophone'
  | 'school';

export interface CulturePillar {
  id: CulturePillarId;
  title: string;
  frTitle: string;
  tagline: string;
  description: string;
}

export interface CultureSection {
  heading: string;
  paragraphs: readonly string[];
  highlightFr?: string;
  highlightEn?: string;
}

export interface CultureVocabItem {
  fr: string;
  en: string;
  note?: string;
}

export interface CultureComparisonNote {
  title: string;
  detail: string;
  comparison?: string;
}

export interface CultureSpeakingPrompt {
  fr: string;
  en: string;
  hint: string;
}

export interface CultureArticle {
  slug: string;
  pillar: CulturePillarId;
  title: string;
  frTitle: string;
  summary: string;
  readingTime: string;
  sections: readonly CultureSection[];
  vocab: readonly CultureVocabItem[];
  didYouKnow: readonly CultureComparisonNote[];
  speakingPrompts: readonly CultureSpeakingPrompt[];
  related: readonly string[];
}
