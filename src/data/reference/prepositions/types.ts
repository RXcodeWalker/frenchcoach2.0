export type PrepositionCategoryId =
  | 'core-contrasts'
  | 'space-geography'
  | 'time-transport'
  | 'verb-preposition-pairs';

export type PrepositionLevel = 'A1' | 'A2' | 'B1';

export type PrepositionDiagramKind =
  | 'a-vs-de'
  | 'en-vs-dans'
  | 'chez-vs-a'
  | 'pour-vs-par'
  | 'countries-cities'
  | 'transport'
  | 'timeline'
  | 'spatial-box'
  | 'verb-bridge-a'
  | 'verb-bridge-de'
  | 'meaning-fork'
  | 'zero-prep'
  | 'contractions'
  | 'avant-devant'
  | 'calendar-clock'
  | 'adjective-bridge';

export interface PrepositionCategory {
  id: PrepositionCategoryId;
  title: string;
  frTitle: string;
  description: string;
}

export interface PrepositionContrastRow {
  /** Key preposition, contraction, or verb+preposition form (e.g. "penser à"). */
  french: string;
  /** Clean speakable French phrase when `french` contains notation symbols like `+` or `→`. */
  pairAudioFr?: string;
  /** Concise rule or meaning gloss. */
  usage: string;
  /** Natural French example sentence using this form. */
  exampleFr: string;
  /** Natural English translation of `exampleFr`. */
  exampleEn: string;
}

export interface PrepositionExample {
  /** French example sentence. */
  fr: string;
  /** Natural English translation. */
  en: string;
  /** Exact verbatim substring(s) of `fr`, separated by ` … ` when non-contiguous. */
  highlight: string;
  /** Brief learner note explaining the choice of preposition or case. */
  note?: string;
}

export interface PrepositionDrillItem {
  id: string;
  /** Sentence text immediately before the blank. */
  sentenceBefore: string;
  /** Sentence text immediately after the blank. */
  sentenceAfter: string;
  /** Natural English translation shown as context. */
  english: string;
  /** 3–4 clickable preposition chips (or `∅` for no preposition). */
  options: readonly string[];
  /** Exact string from `options` that completes the sentence correctly. */
  answer: string;
  /** Complete French sentence for audio playback after answering. */
  fullSentenceFr: string;
  /** Clear explanation shown as soon as a chip is selected. */
  explanation: string;
}

export interface PrepositionCommonMistake {
  wrongFr: string;
  rightFr: string;
  why: string;
}

export interface PrepositionPattern {
  slug: string;
  title: string;
  frTitle: string;
  category: PrepositionCategoryId;
  level: PrepositionLevel;
  /** Concise one-sentence summary shown on hub cards and meta descriptions. */
  summary: string;
  /** Highlighted prepositions or verb pairs shown as quick pills. */
  keyPrepositions: readonly string[];
  /** Core structural formula. */
  formula: string;
  /** Diagram variant rendered by `PrepositionDiagram`. */
  diagramKind: PrepositionDiagramKind;
  /** Takeaway caption displayed below the SVG diagram. */
  diagramCaption: string;
  /** Short, learner-friendly explanation (2–4 sentences). */
  explanation: string;
  /** 3–4 high-value rules and edge cases. */
  keyRules: readonly string[];
  /** High-frequency English-speaker pitfall with correction. */
  commonMistake: PrepositionCommonMistake;
  /** Heading for the contrast/pairings grid. */
  pairingsTitle: string;
  /** Core preposition contrasts or verb+preposition pairs with audio. */
  pairings: readonly PrepositionContrastRow[];
  /** 3–4 contextual French examples with highlights and slow/normal audio. */
  examples: readonly PrepositionExample[];
  /** 4–5 interactive fill-in-the-blank drill items. */
  drill: readonly PrepositionDrillItem[];
  /** Related pattern slugs for cross-linking. */
  relatedSlugs: readonly string[];
  /** Optional `/learn?topic=...` topic key for deeper speaking practice. */
  learnTopic?: string;
}
