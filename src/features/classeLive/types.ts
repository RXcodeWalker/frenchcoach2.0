/**
 * Classe Live (docs/systems/classe-live.md): a live class quiz. These are the shapes the
 * backend RPCs (migration 20261202090000_classe_live.sql) take and return.
 */

/** Tap one of 2–4 choices. `answer` is the index of the right one. */
export interface ChoiceQuestion {
  kind: 'choice';
  prompt: string;
  choices: string[];
  answer: number;
  /** Shown with the answer after the reveal. */
  note?: string;
}

/** Say (or type) the French. Marked against `accept` after `liveNorm` — otherwise exact. */
export interface SayQuestion {
  kind: 'say';
  prompt: string;
  accept: string[];
  note?: string;
}

export type LiveQuestion = ChoiceQuestion | SayQuestion;

export interface LiveSettings {
  choiceSeconds: number;
  saySeconds: number;
  /** 'generated' gives every player a fun French name instead of the one they type. */
  names: 'free' | 'generated';
}

export const DEFAULT_SETTINGS: LiveSettings = { choiceSeconds: 20, saySeconds: 30, names: 'free' };

export type LivePhase = 'lobby' | 'question' | 'reveal' | 'scores' | 'final';

/** The public part of a question: never the answer key before the reveal. */
export interface PublicQuestion {
  index: number;
  kind: 'choice' | 'say';
  prompt: string;
  choices: string[] | null;
  openAt: string;
  endsAt: string;
}

export interface QuestionKey {
  answer: number | null;
  accept: string[] | null;
  note: string | null;
}

export interface PodiumEntry {
  nickname: string;
  score: number;
  rank: number;
}

export interface PlayerState {
  serverNow: string;
  phase: LivePhase;
  version: number;
  title: string;
  code: string;
  total: number;
  me: {
    nickname: string;
    score: number;
    streak: number;
    rank: number;
    prevRank: number | null;
    players: number;
    ahead: { nickname: string; gap: number } | null;
  };
  question: PublicQuestion | null;
  myAnswer: {
    choice: number | null;
    said: string | null;
    spoken: boolean;
    correct: boolean | null;
    points: number | null;
    bonus: number | null;
  } | null;
  key: QuestionKey | null;
  podium: PodiumEntry[] | null;
}

export interface HostPlayer {
  id: string;
  nickname: string;
  score: number;
  streak: number;
  rank: number;
  prevRank: number | null;
  answered: boolean;
  connected: boolean;
  /** Points won on the current question (after the reveal). */
  gained: number;
}

export interface HostState {
  serverNow: string;
  gameId: string;
  code: string;
  title: string;
  phase: LivePhase;
  version: number;
  locked: boolean;
  settings: LiveSettings;
  total: number;
  question: PublicQuestion | null;
  key: QuestionKey | null;
  players: HostPlayer[];
  answered: number;
  correct: number | null;
  counts: number[] | null;
  commonSlips: { text: string; count: number }[] | null;
}

export interface MyGame {
  gameId: string;
  code: string;
  title: string;
  phase: LivePhase;
  createdAt: string;
  endedAt: string | null;
  total: number;
  players: number;
}

export interface ReportQuestion {
  index: number;
  kind: 'choice' | 'say';
  prompt: string;
  choices: string[] | null;
  answer: number | null;
  accept: string[] | null;
  note: string | null;
  asked: boolean;
  answered: number;
  correct: number;
  spoken: number;
  avgMs: number | null;
  counts: number[] | null;
  slips: { text: string; count: number }[] | null;
}

export interface ReportAnswer {
  index: number;
  correct: boolean;
  points: number;
  ms: number;
  choice: number | null;
  said: string | null;
  spoken: boolean;
}

export interface ReportPlayer {
  nickname: string;
  score: number;
  rank: number;
  answers: ReportAnswer[];
}

export interface LiveReport {
  gameId: string;
  title: string;
  code: string;
  createdAt: string;
  endedAt: string | null;
  phase: LivePhase;
  questions: ReportQuestion[];
  players: ReportPlayer[];
}

export interface SavedDeck {
  id: string;
  title: string;
  questions: LiveQuestion[];
  updatedAt: string;
}
