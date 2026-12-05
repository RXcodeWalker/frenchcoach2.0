export type FalseFriendLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type FalseFriendKind = 'false-friend' | 'confusable';

export interface ComparisonSide {
  /** Headword or expression being compared. */
  term: string;
  /** Language of this side ('fr' for French, 'en' for English trap). */
  lang: 'fr' | 'en';
  /** IPA transcription. */
  ipa: string;
  /** Learner-friendly phonetic hint. */
  pronunciationHint: string;
  /** Part of speech, e.g. "verb", "adverb", "noun (f.)". */
  partOfSpeech: string;
  /** Core meaning in English. */
  meaning: string;
  /** For English trap sides, the actual French word/phrase to use instead. */
  frenchEquivalent?: string;
}

export interface FalseFriendExample {
  /** French example sentence. */
  fr: string;
  /** Natural English translation. */
  en: string;
  /** Exact verbatim substring of `fr` to highlight. */
  highlight: string;
  /** Which side of the pair this example illustrates. */
  illustrates: 'A' | 'B';
  /** Optional learner note explaining the nuance. */
  note?: string;
}

export interface SpotTheTrapQuestion {
  id: string;
  /** Question prompt (often a sentence with `___` or a trap-spotting scenario). */
  prompt: string;
  /** Optional English translation or context cue. */
  promptEn?: string;
  /** 3–4 answer choices. */
  options: readonly string[];
  /** Zero-based index of the single correct option. */
  correctIndex: number;
  /** Explanation shown immediately after answering. */
  explanation: string;
}

export interface FalseFriendPair {
  slug: string;
  /** Page title & breadcrumb leaf label. */
  title: string;
  kind: FalseFriendKind;
  level: FalseFriendLevel;
  /** One-sentence summary for hub cards and SEO descriptions. */
  summary: string;
  /** Explanation of why English/French learners confuse the two. */
  whyMixedUp: string;
  /** Quick rule of thumb or mnemonic. */
  memoryTip: string;
  sideA: ComparisonSide;
  sideB: ComparisonSide;
  /** 3–4 French examples with English translations and TTS audio. */
  examples: readonly FalseFriendExample[];
  /** 3–4 interactive "Spot the Trap" questions. */
  quiz: readonly SpotTheTrapQuestion[];
  /** Related pair slugs for cross-linking. */
  relatedSlugs: readonly string[];
}
