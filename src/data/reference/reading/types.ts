export type CefrLevel = 'A1' | 'A2' | 'B1';

export type ReadingCategory = 'Story' | 'Culture' | 'Everyday Life';

export interface GlossaryEntry {
  /** Base / dictionary form (e.g. "boulangerie", "acheter"). */
  lemma: string;
  /** Gender and/or part of speech (e.g. "f. noun", "m. noun", "verb", "adj."). */
  pos: string;
  /** Clear English meaning in context. */
  en: string;
  /** Optional grammar or usage note. */
  note?: string;
  /** Short example sentence in French. */
  exampleFr: string;
  /** English translation of the example sentence. */
  exampleEn: string;
}

export interface ReadingSentence {
  id: string;
  fr: string;
  en: string;
}

export interface ReadingParagraph {
  id: string;
  sentences: readonly ReadingSentence[];
}

export interface ReadingQuestion {
  id: string;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
}

export interface ReadingPassage {
  slug: string;
  title: string;
  frTitle: string;
  level: CefrLevel;
  category: ReadingCategory;
  topic: string;
  readTimeLabel: string;
  summary: string;
  readingTip: string;
  paragraphs: readonly ReadingParagraph[];
  glossary: Readonly<Record<string, GlossaryEntry>>;
  questions: readonly ReadingQuestion[];
  related: readonly string[];
}
