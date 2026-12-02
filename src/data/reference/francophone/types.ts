export type FrancophoneMacroAreaId =
  | 'americas'
  | 'europe'
  | 'africa'
  | 'overseas-regional';

export interface FrancophoneMacroArea {
  id: FrancophoneMacroAreaId;
  label: string;
  description: string;
}

export interface FrancophoneVocabComparison {
  regional: string;
  standard: string;
  english: string;
  register?: 'everyday' | 'colloquial' | 'formal' | 'slang';
  note?: string;
}

export interface FrancophoneGrammarPronunciationNote {
  title: string;
  category: 'pronunciation' | 'grammar' | 'pragmatics';
  detail: string;
  exampleFr?: string;
  exampleEn?: string;
}

export interface FrancophoneCulturalNote {
  title: string;
  detail: string;
}

export interface FrancophoneSampleSentence {
  regionalFr: string;
  standardFr: string;
  en: string;
  context: string;
}

export interface FrancophoneLinguisticProfile {
  contactLanguages: readonly string[];
  keyTraits: readonly string[];
  mutualIntelligibility: string;
}

export interface FrancophoneRegion {
  slug: string;
  name: string;
  frName: string;
  macroArea: FrancophoneMacroAreaId;
  countries: readonly string[];
  speakerEstimate: string;
  tagline: string;
  summary: string;
  overview: readonly string[];
  linguisticProfile: FrancophoneLinguisticProfile;
  comparisons: readonly FrancophoneVocabComparison[];
  pronunciationAndGrammar: readonly FrancophoneGrammarPronunciationNote[];
  culturalNotes: readonly FrancophoneCulturalNote[];
  sampleSentences: readonly FrancophoneSampleSentence[];
  related: readonly string[];
}
