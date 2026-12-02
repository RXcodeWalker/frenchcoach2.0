export type EtiquetteCategoryId =
  | 'greetings-register'
  | 'food-shops'
  | 'public-social'
  | 'work-study';

export interface EtiquetteCategory {
  id: EtiquetteCategoryId;
  title: string;
  frTitle: string;
  description: string;
}

export interface EtiquetteSection {
  heading: string;
  paragraphs: readonly string[];
  highlightFr?: string;
  highlightEn?: string;
}

export interface EtiquetteDoOrDont {
  type: 'do' | 'dont';
  title: string;
  detail: string;
  exampleFr?: string;
  exampleEn?: string;
}

export interface EtiquettePhrase {
  fr: string;
  en: string;
  register?: string;
  note?: string;
}

export interface EtiquetteDialogueLine {
  speaker: string;
  fr: string;
  en: string;
}

export interface EtiquetteDialogue {
  context: string;
  lines: readonly EtiquetteDialogueLine[];
}

export interface EtiquetteQuizOption {
  label: string;
  correct: boolean;
  explanation: string;
}

export interface EtiquetteQuizQuestion {
  question: string;
  options: readonly EtiquetteQuizOption[];
}

export interface EtiquetteSpeakingPrompt {
  fr: string;
  en: string;
  hint: string;
}

export interface EtiquetteSituation {
  slug: string;
  category: EtiquetteCategoryId;
  title: string;
  frTitle: string;
  summary: string;
  readingTime: string;
  sections: readonly EtiquetteSection[];
  dosAndDonts: readonly EtiquetteDoOrDont[];
  phrases: readonly EtiquettePhrase[];
  dialogue: EtiquetteDialogue;
  quiz: readonly EtiquetteQuizQuestion[];
  speakingPrompts: readonly EtiquetteSpeakingPrompt[];
  related: readonly string[];
}

export interface TuVousOption {
  label: string;
  nextId: string;
}

export interface TuVousQuestionNode {
  id: string;
  kind: 'question';
  prompt: string;
  subtext?: string;
  options: readonly TuVousOption[];
}

export interface TuVousResultNode {
  id: string;
  kind: 'result';
  pronoun: 'tu' | 'vous';
  headline: string;
  explanation: string;
  exampleFr: string;
  exampleEn: string;
  caveat?: string;
}

export type TuVousNode = TuVousQuestionNode | TuVousResultNode;
