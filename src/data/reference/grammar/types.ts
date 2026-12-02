export type GrammarLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type GrammarCategoryId =
  | 'articles-nouns'
  | 'adjectives-pronouns'
  | 'present-tense'
  | 'past-tenses'
  | 'future-conditional-subjunctive'
  | 'negation-questions-syntax'
  | 'prepositions-time';

export interface GrammarCategory {
  id: GrammarCategoryId;
  title: string;
  frTitle: string;
  description: string;
}

export interface GrammarExample {
  /** French example sentence. */
  fr: string;
  /** Natural English translation. */
  en: string;
  /** Exact verbatim substring of `fr` illustrating the grammar pattern. */
  highlight: string;
  /** Brief learner note explaining why this form is used. */
  note?: string;
}

export interface GrammarSpeakingDrill {
  /** Task prompt in English telling the learner what to say. */
  promptEn: string;
  /** Optional French question/cue to respond to. */
  promptFr?: string;
  /** Target pattern to include when speaking. */
  targetPattern: string;
  /** Sample response in French (playable with audio). */
  modelAnswerFr: string;
  /** English gloss of the sample response. */
  modelAnswerEn: string;
  /** Self-check criteria the learner can tick off after speaking. */
  checklist: readonly string[];
  /** Optional Learn topic key for deeper speaking practice. */
  learnTopic?: string;
}

export interface GrammarQuizQuestion {
  id: string;
  kind: 'mcq' | 'fill';
  /** Question text in English or French with `___` for blanks. */
  prompt: string;
  /** Optional English translation or hint for the sentence. */
  promptEn?: string;
  /** 3-4 choices (shown as multiple-choice buttons or word-bank hints). */
  options: readonly string[];
  /** Zero-based index into `options` of the single correct answer. */
  correctIndex: number;
  /** Optional accepted text inputs for `fill` questions (case/space trimmed). */
  acceptedAnswers?: readonly string[];
  /** Clear explanation shown after answering. */
  explanation: string;
}

export interface GrammarPoint {
  slug: string;
  title: string;
  frTitle?: string;
  category: GrammarCategoryId;
  level: GrammarLevel;
  /** One-sentence summary shown on hub cards and meta descriptions. */
  summary: string;
  /** Crisp formula or structural pattern. */
  formula: string;
  /** Short, learner-friendly explanation (2-4 sentences). */
  explanation: string;
  /** 2-4 high-value rules or common traps to watch out for. */
  keyRules: readonly string[];
  /** 3-5 French examples with English glosses and highlights. */
  examples: readonly GrammarExample[];
  /** Interactive speaking drill with prompt, model answer, and checklist. */
  speakingDrill: GrammarSpeakingDrill;
  /** 3-4 interactive quiz questions with instant feedback. */
  quiz: readonly GrammarQuizQuestion[];
  /** Related grammar slugs for cross-linking. */
  relatedSlugs: readonly string[];
}
