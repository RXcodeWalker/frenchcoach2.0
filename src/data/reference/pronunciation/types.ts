export type PhonemeCategory =
  | 'oral-vowels'
  | 'nasal-vowels'
  | 'semi-vowels'
  | 'consonants';

export type TongueHeight = 'high' | 'mid-high' | 'mid-low' | 'low';
export type TongueFrontness = 'front' | 'central' | 'back';
export type LipRounding = 'rounded' | 'spread' | 'neutral';
export type Voicing = 'voiced' | 'voiceless';

export type ArticulationPlace =
  | 'vocalic'
  | 'bilabial'
  | 'labiodental'
  | 'dental-alveolar'
  | 'postalveolar'
  | 'palatal'
  | 'velar'
  | 'uvular';

export type ArticulationManner =
  | 'oral-vowel'
  | 'nasal-vowel'
  | 'glide'
  | 'stop'
  | 'fricative'
  | 'nasal-stop'
  | 'liquid';

export interface ArticulationProfile {
  kind: 'vowel' | 'nasal-vowel' | 'semi-vowel' | 'consonant';
  tongueHeight: TongueHeight;
  tongueFrontness: TongueFrontness;
  lipRounding: LipRounding;
  /** True when the velum lowers so air resonates through the nasal passage. */
  nasalFlow: boolean;
  voicing: Voicing;
  place: ArticulationPlace;
  manner: ArticulationManner;
  /** Concise phonetic description shown below the SVG diagram. */
  summaryLabel: string;
}

export interface GraphemeExample {
  word: string;
  ipa: string;
  gloss: string;
}

export interface GraphemeSpelling {
  spelling: string;
  positionNote: string;
  examples: GraphemeExample[];
}

export interface LearnerTrap {
  trap: string;
  fix: string;
  exampleFr?: string;
}

export interface MinimalPair {
  id: string;
  targetWord: string;
  targetIpa: string;
  targetGloss: string;
  contrastWord: string;
  contrastIpa: string;
  contrastGloss: string;
  contrastSlug: string;
  contrastIpaSymbol: string;
  tip: string;
}

export interface EarCheckOption {
  label: string;
  word: string;
  ipa: string;
}

export interface EarCheckItem {
  id: string;
  promptWord: string;
  promptIpa: string;
  promptGloss: string;
  optionA: EarCheckOption;
  optionB: EarCheckOption;
  correctOption: 'A' | 'B';
  explanation: string;
}

export interface PhonemeEntry {
  slug: string;
  ipa: string;
  ipaRaw: string;
  title: string;
  shortLabel: string;
  category: PhonemeCategory;
  keyWord: {
    fr: string;
    ipa: string;
    en: string;
  };
  englishApprox: string;
  articulatoryDesc: string;
  articulation: ArticulationProfile;
  spellings: GraphemeSpelling[];
  learnerTraps: LearnerTrap[];
  minimalPairs: MinimalPair[];
  earCheck: EarCheckItem[];
  exampleSentence: {
    fr: string;
    ipa: string;
    en: string;
  };
  relatedSlugs: string[];
  labFocusNote: string;
}

export interface CategoryMeta {
  id: PhonemeCategory;
  title: string;
  subtitle: string;
  description: string;
}

export interface LiaisonRuleEntry {
  id: string;
  title: string;
  kind: 'obligatory' | 'forbidden' | 'silent-final' | 'silent-h';
  badge: string;
  summary: string;
  soundHint?: string;
  linkedSoundSlug?: string;
  examples: {
    fr: string;
    ipa: string;
    en: string;
    note: string;
  }[];
}
