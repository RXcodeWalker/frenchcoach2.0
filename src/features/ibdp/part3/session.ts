/**
 * The Oral Part 3 (general discussion) drill as a pure state machine (ibdp §7, ADR 0019/0020).
 * No React, storage, network or clock: the screen feeds in elapsed seconds (`tick`) and API results.
 *
 *   setup → examiner_speaking → candidate_turn → waiting → examiner_speaking → … → wrapping
 *         → feedback_loading → feedback | error
 *
 * Timing comes from `ORAL_FORMAT[level]`'s Part 3 line ("5–6 minutes", guide p.43/50): from the lower
 * bound the next turn is sent with `wrap_up: true` (the examiner closes politely); at the upper bound
 * the discussion ends. If the upper bound passes while a turn request is in flight, that turn's reply
 * is still delivered as the closing line (a few seconds at most), then feedback loads.
 *
 * Nothing here is a mark, XP, a `Session` or Learn evidence; it never imports the 0520 pipeline.
 */
import { ORAL_FORMAT, type Level, type ThemeId } from '../../../domain/ibdp';
import { PART3_QUESTIONS, type Part3Question } from '../../../data/ibdp/part3Questions';
import type {
  IbdpApiErrorKind,
  OralFeedbackRequest,
  OralFeedbackResponse,
  OralLine,
  OralTurnRequest,
  OralTurnResponse,
} from '../ibdpApi';

/** An original line (not IB wording) that signals the change of part, in the tu register of the bank. */
export const PART3_INTRO_LINE = 'Passons maintenant à la discussion générale.';

/** The backend keeps the newest 30 turn-history lines and 40 feedback lines (`ibdp_oral.py`). */
export const TURN_HISTORY_MAX = 30;
export const FEEDBACK_LINES_MAX = 40;
/** The backend rejects a transcript line over 4,000 characters (`OralTurnLine.text`). */
export const TEXT_MAX_CHARS = 4000;
/** A forced end waits for an answer in progress, but not for ever: this long past the upper bound it ends regardless. */
export const HOLD_LIMIT_SEC = 60;

export type Phase =
  | 'setup'
  | 'examiner_speaking'
  | 'candidate_turn'
  | 'waiting'
  | 'wrapping'
  | 'feedback_loading'
  | 'feedback'
  | 'error';

export interface Part3Bounds { minSec: number; maxSec: number }

/** The Part 3 timing from the sourced format ("5–6 minutes"), in seconds. */
export function part3Bounds(level: Level): Part3Bounds {
  const part = ORAL_FORMAT[level].parts.find((p) => p.id === 'general-discussion');
  const m = part ? /(\d+)\s*[–-]\s*(\d+)/.exec(part.timing) : null;
  if (!m) throw new Error(`No Part 3 timing for ${level}`);
  return { minSec: Number(m[1]) * 60, maxSec: Number(m[2]) * 60 };
}

export interface SessionError {
  kind: IbdpApiErrorKind;
  message: string;
  /** What "Try again" repeats. */
  retry: 'turn' | 'feedback';
}

export interface Part3State {
  phase: Phase;
  level: Level;
  /** The theme the discussion is on now. */
  themeId: ThemeId;
  startThemeId: ThemeId;
  themesCovered: ThemeId[];
  openingQuestionId: string;
  openingQuestion: string;
  history: OralLine[];
  elapsedSec: number;
  /** The examiner's closing line is being (or has been) delivered. */
  closing: boolean;
  /** The upper bound passed while a turn request was in flight. */
  forceEnd: boolean;
  /** The hold limit passed: the screen sends what the learner has (or nothing) and the discussion ends. */
  hardStop: boolean;
  /** The candidate is recording, transcribing or typing: a forced end waits for the answer. */
  answering: boolean;
  /** The turn in flight asked the examiner to close (`wrap_up`), decided when it was sent. */
  wrapSent: boolean;
  turnId: string;
  requestId: string;
  feedback: OralFeedbackResponse | null;
  error: SessionError | null;
}

export function initialState(level: Level = 'SL'): Part3State {
  return {
    phase: 'setup',
    level,
    themeId: 'identities',
    startThemeId: 'identities',
    themesCovered: [],
    openingQuestionId: '',
    openingQuestion: '',
    history: [],
    elapsedSec: 0,
    closing: false,
    forceEnd: false,
    hardStop: false,
    answering: false,
    wrapSent: false,
    turnId: '',
    requestId: '',
    feedback: null,
    error: null,
  };
}

export type Part3Action =
  | { type: 'start'; level: Level; question: Part3Question; requestId: string }
  | { type: 'examiner_done' }
  | { type: 'tick'; elapsedSec: number }
  | { type: 'candidate_submit'; text: string; turnId: string }
  | { type: 'turn_ok'; response: OralTurnResponse }
  | { type: 'turn_failed'; error: Omit<SessionError, 'retry'> }
  | { type: 'answering'; value: boolean }
  | { type: 'end_now' }
  /** After a limit error mid-discussion: judge what was said so far instead of losing it. */
  | { type: 'feedback_so_far' }
  | { type: 'feedback_ok'; feedback: OralFeedbackResponse }
  | { type: 'feedback_failed'; error: Omit<SessionError, 'retry'> }
  | { type: 'retry' }
  | { type: 'reset' };

const IN_DISCUSSION: readonly Phase[] = ['examiner_speaking', 'candidate_turn', 'waiting', 'wrapping'];

export function part3Reducer(state: Part3State, action: Part3Action): Part3State {
  switch (action.type) {
    case 'start': {
      const q = action.question;
      return {
        ...initialState(action.level),
        phase: 'examiner_speaking',
        themeId: q.themeId,
        startThemeId: q.themeId,
        themesCovered: [q.themeId],
        openingQuestionId: q.id,
        openingQuestion: q.fr,
        history: [{ speaker: 'examiner', text: `${PART3_INTRO_LINE} ${q.fr}` }],
        requestId: action.requestId,
      };
    }
    case 'examiner_done':
      if (state.phase === 'examiner_speaking') return { ...state, phase: 'candidate_turn' };
      if (state.phase === 'wrapping') return { ...state, phase: 'feedback_loading', error: null };
      return state;
    case 'tick': {
      if (!IN_DISCUSSION.includes(state.phase)) return state;
      const elapsedSec = Math.max(state.elapsedSec, action.elapsedSec);
      const next = { ...state, elapsedSec };
      if (elapsedSec < part3Bounds(state.level).maxSec || state.phase === 'wrapping') return next;
      // Upper bound: end now. A request in flight finishes as the closing line.
      if (state.phase === 'waiting') return { ...next, forceEnd: true };
      // Never drop an answer being recorded, transcribed or typed: hold the end until it arrives.
      if (state.phase === 'candidate_turn' && state.answering) return { ...next, forceEnd: true, hardStop: elapsedSec >= part3Bounds(state.level).maxSec + HOLD_LIMIT_SEC };
      return { ...next, phase: 'feedback_loading', error: null };
    }
    case 'candidate_submit': {
      if (state.phase !== 'candidate_turn') return state;
      const text = action.text.trim().slice(0, TEXT_MAX_CHARS);
      if (!text) return state;
      const history: OralLine[] = [...state.history, { speaker: 'candidate', text }];
      // Time ran out while this answer was being given: keep it, and go straight to feedback (no more examiner).
      if (state.forceEnd) return { ...state, phase: 'feedback_loading', answering: false, history, error: null };
      return { ...state, phase: 'waiting', answering: false, history, turnId: action.turnId, wrapSent: shouldWrapUp(state), error: null };
    }
    case 'turn_ok': {
      if (state.phase !== 'waiting') return state;
      const { reply, move, theme_id } = action.response;
      const closing = move === 'close' || state.wrapSent || state.forceEnd;
      return {
        ...state,
        phase: closing ? 'wrapping' : 'examiner_speaking',
        closing,
        themeId: theme_id,
        themesCovered: state.themesCovered.includes(theme_id) ? state.themesCovered : [...state.themesCovered, theme_id],
        history: [...state.history, { speaker: 'examiner', text: reply }],
      };
    }
    case 'turn_failed':
      if (state.phase !== 'waiting') return state;
      return { ...state, phase: 'error', error: { ...action.error, retry: 'turn' } };
    case 'answering': {
      if (state.phase !== 'candidate_turn') return state;
      // The held answer produced nothing (empty transcript): the discussion is over.
      if (!action.value && state.forceEnd) return { ...state, answering: false, phase: 'feedback_loading', error: null };
      return { ...state, answering: action.value };
    }
    case 'feedback_so_far':
      return state.phase === 'error' && state.error?.retry === 'turn'
        ? { ...state, phase: 'feedback_loading', error: null }
        : state;
    case 'end_now':
      if (!IN_DISCUSSION.includes(state.phase)) return state;
      return { ...state, phase: 'feedback_loading', error: null };
    case 'feedback_ok':
      return state.phase === 'feedback_loading' ? { ...state, phase: 'feedback', feedback: action.feedback } : state;
    case 'feedback_failed':
      return state.phase === 'feedback_loading' ? { ...state, phase: 'error', error: { ...action.error, retry: 'feedback' } } : state;
    case 'retry':
      if (state.phase !== 'error' || !state.error) return state;
      return state.error.retry === 'turn'
        ? { ...state, phase: 'waiting', wrapSent: shouldWrapUp(state), error: null }
        : { ...state, phase: 'feedback_loading', error: null };
    case 'reset':
      return initialState(state.level);
  }
}

/** True once the lower bound has passed: the next turn asks the examiner to close. */
export const shouldWrapUp = (state: Part3State): boolean => state.elapsedSec >= part3Bounds(state.level).minSec || state.forceEnd;

/** The request for the turn in flight (`phase === 'waiting'`). History excludes the answer being sent. */
export function turnRequest(state: Part3State): OralTurnRequest {
  const last = state.history[state.history.length - 1];
  const prior = last?.speaker === 'candidate' ? state.history.slice(0, -1) : state.history;
  return {
    turn_id: state.turnId,
    level: state.level,
    part: 'part3',
    theme_id: state.themeId,
    opening_question: state.openingQuestion,
    history: prior.slice(-TURN_HISTORY_MAX),
    candidate_transcript: last?.speaker === 'candidate' ? last.text : '',
    elapsed_sec: Math.round(state.elapsedSec),
    themes_covered: state.themesCovered,
    wrap_up: state.wrapSent || state.forceEnd,
  };
}

export function feedbackRequest(state: Part3State): OralFeedbackRequest {
  return {
    request_id: state.requestId,
    level: state.level,
    part: 'part3',
    edition: 'LB2020',
    transcript: state.history.slice(-FEEDBACK_LINES_MAX),
    duration_sec: Math.round(state.elapsedSec),
    themes_covered: state.themesCovered,
  };
}

/** The opening question: random among the bank for this level and theme, not `avoidId` when another exists. */
export function pickOpening(level: Level, themeId: ThemeId, rng: () => number = Math.random, avoidId?: string): Part3Question {
  const pool = PART3_QUESTIONS.filter((q) => q.level === level && q.themeId === themeId);
  if (pool.length === 0) throw new Error(`No Part 3 question for ${level}/${themeId}`);
  const fresh = pool.filter((q) => q.id !== avoidId);
  const from = fresh.length > 0 ? fresh : pool;
  return from[Math.min(from.length - 1, Math.floor(rng() * from.length))];
}

export const candidateTurnCount = (state: Part3State): number => state.history.filter((l) => l.speaker === 'candidate').length;
