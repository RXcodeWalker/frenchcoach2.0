/**
 * The individual-oral simulator (SL on a visual stimulus, HL on a pasted literary extract) as a pure state machine (ibdp §7, ADR 0019/0020 + its 2026-12-04 amendment).
 * No React, storage, network or clock: the screen feeds in elapsed seconds and API results.
 *
 *   setup → prep → presentation → interlude → [part 2: examiner_speaking ⇄ candidate_turn → waiting …
 *         → wrapping] → [part 3: same machinery] → feedback_loading → feedback | error
 *
 * Timings are read from `ORAL_FORMAT[level]` (SL guide p.43, HL p.50): preparation 15 min at SL and 20 at HL (may end early), Part 1
 * 3–4 min (recording is cut at the upper bound), Part 2 4–5 min, Part 3 5–6 min. For the two discussion
 * parts the next turn is sent with `wrap_up` from the lower bound, and at the upper bound the part
 * ends — held while the learner is answering, and a request in flight is delivered as the closing line.
 * Part 2 ends into Part 3 (SL: an opening on a theme OTHER than the stimulus's; HL: any theme, the extract has none);
 * Part 3 ends into feedback. The material of Parts 1–2 is `material`: `{kind:'stimulus'}` (SL) or `{kind:'extract'}` (HL).
 *
 * Nothing here is a mark, XP, a `Session` or Learn evidence; preparation notes live only in this state.
 * It never imports the 0520 pipeline.
 */
import { ORAL_FORMAT, type Level, type ThemeId } from '../../../domain/ibdp';
import { PART3_QUESTIONS, type Part3Question } from '../../../data/ibdp/part3Questions';
import { VISUAL_STIMULI, type VisualStimulus } from '../../../data/ibdp/stimuli';
import { MAX_AUTHOR_CHARS, MAX_TEXT_CHARS, MAX_TITLE_CHARS } from '../extracts';
import { HOLD_LIMIT_SEC, PART3_INTRO_LINE, TEXT_MAX_CHARS, TURN_HISTORY_MAX } from '../part3/session';
import type {
  IbdpApiErrorKind,
  OralFeedbackRequest,
  OralFeedbackResponse,
  OralPartLine,
  OralExtractBody,
  OralStimulusBody,
  OralTurnRequest,
  OralTurnResponse,
} from '../ibdpApi';

export { HOLD_LIMIT_SEC, PART3_INTRO_LINE };
/** Original lines (not IB wording), tu register, that signal each change of part. */
export const PART1_END_LINE = 'Merci. Parlons maintenant un peu plus de ta présentation.';

/** The backend keeps at most 80 lines of a full transcript (`FULL_MAX_TURNS`). */
const FULL_LINES_MAX = 80;
/** SL preparation: 15 minutes (`ORAL_FORMAT.SL` preparation); HL's is `prepSeconds('HL')`. At most 10 bullet lines of notes (`PREPARATION_RULES.notes`). */
export const PREP_SEC = 15 * 60;
export const NOTES_MAX_LINES = 10;
/** The backend's cap on the presentation it will read. */
export const PRESENTATION_MAX_CHARS = 3000;

export type Part = 'part1' | 'part2' | 'part3';
export type Phase =
  | 'setup'
  | 'prep'
  | 'presentation'
  | 'interlude'
  | 'examiner_speaking'
  | 'candidate_turn'
  | 'waiting'
  | 'wrapping'
  | 'feedback_loading'
  | 'feedback'
  | 'error';

export interface PartBounds { minSec: number; maxSec: number }

const PART_ID: Record<Part, string> = { part1: 'presentation', part2: 'follow-up-discussion', part3: 'general-discussion' };

/** Preparation time from the sourced format ("15 minutes" at SL, "20 minutes" at HL), in seconds. */
export function prepSeconds(level: Level): number {
  const found = ORAL_FORMAT[level].parts.find((p) => p.id === 'preparation');
  const m = found ? /(\d+)\s*minutes/.exec(found.timing) : null;
  if (!m) throw new Error(`No preparation timing for ${level}`);
  return Number(m[1]) * 60;
}

/** A part's timing from the sourced format ("3–4 minutes"), in seconds. */
export function partBounds(level: Level, part: Part): PartBounds {
  const found = ORAL_FORMAT[level].parts.find((p) => p.id === PART_ID[part]);
  const m = found ? /(\d+)\s*[–-]\s*(\d+)/.exec(found.timing) : null;
  if (!m) throw new Error(`No ${part} timing for ${level}`);
  return { minSec: Number(m[1]) * 60, maxSec: Number(m[2]) * 60 };
}

export interface SessionError {
  kind: IbdpApiErrorKind;
  message: string;
  /** What "Try again" repeats. */
  retry: 'turn' | 'feedback';
}

/** Two stimuli from two DIFFERENT themes, random (`ORAL_FORMAT.SL` preparation). */
export function pickTwoStimuli(rng: () => number = Math.random, pool: readonly VisualStimulus[] = VISUAL_STIMULI): [VisualStimulus, VisualStimulus] {
  const at = <T,>(xs: readonly T[]): T => xs[Math.min(xs.length - 1, Math.floor(rng() * xs.length))];
  const first = at(pool);
  const others = pool.filter((s) => s.themeId !== first.themeId);
  if (others.length === 0) throw new Error('The stimulus bank needs images from at least two themes');
  const second = at(others);
  return rng() < 0.5 ? [first, second] : [second, first];
}

/**
 * The Part 3 opener: a bank question from a theme OTHER than the stimulus's (SL: at least one additional theme).
 * At HL (`stimulusTheme` null) the oral started from literature, so any theme of the level is a fair opener.
 */
export function pickPart3Opening(level: Level, stimulusTheme: ThemeId | null, rng: () => number = Math.random, avoidId?: string): Part3Question {
  const pool = PART3_QUESTIONS.filter((q) => q.level === level && (stimulusTheme === null || q.themeId !== stimulusTheme));
  if (pool.length === 0) throw new Error(`No Part 3 question for ${level} outside ${stimulusTheme ?? 'no theme'}`);
  const fresh = pool.filter((q) => q.id !== avoidId);
  const from = fresh.length > 0 ? fresh : pool;
  return from[Math.min(from.length - 1, Math.floor(rng() * from.length))];
}

/** At most 10 lines: the pad refuses an eleventh. */
export function capNotes(text: string): string {
  return text.split('\n').slice(0, NOTES_MAX_LINES).join('\n');
}

/** What Parts 1–2 are about: the SL visual stimulus (with its theme) or the HL extract the learner chose. */
export type OralMaterial =
  | ({ kind: 'stimulus'; id: string } & OralStimulusBody)
  | ({ kind: 'extract'; id: string } & OralExtractBody);

/** A transcript line tagged with the part it was said in. */
export type OralLineState = OralPartLine;

export interface OralState {
  phase: Phase;
  level: Level;
  part: Part;
  requestId: string;
  // preparation
  options: readonly [string, string] | null;
  chosenId: string | null;
  notes: string;
  prepElapsedSec: number;
  prepExpired: boolean;
  // the chosen stimulus / extract (copied in, so the machine needs no lookup)
  material: OralMaterial | null;
  // Part 1
  presentation: string;
  /** The upper bound passed: the screen stops the recording and sends what there is. */
  presentationCut: boolean;
  // discussion
  themeId: ThemeId;
  themesCovered: ThemeId[];
  part3Question: Part3Question | null;
  openingQuestion: string;
  history: OralLineState[];
  /** Seconds in the current part. */
  elapsedSec: number;
  durations: { presentation: number; part2: number; part3: number };
  closing: boolean;
  forceEnd: boolean;
  /** The hold limit passed: the screen sends what the learner has (or nothing) and the part ends. */
  hardStop: boolean;
  answering: boolean;
  wrapSent: boolean;
  turnId: string;
  feedback: OralFeedbackResponse | null;
  error: SessionError | null;
}

export function initialState(level: Level = 'SL'): OralState {
  return {
    phase: 'setup',
    level,
    part: 'part1',
    requestId: '',
    options: null,
    chosenId: null,
    notes: '',
    prepElapsedSec: 0,
    prepExpired: false,
    material: null,
    presentation: '',
    presentationCut: false,
    themeId: 'identities',
    themesCovered: [],
    part3Question: null,
    openingQuestion: '',
    history: [],
    elapsedSec: 0,
    durations: { presentation: 0, part2: 0, part3: 0 },
    closing: false,
    forceEnd: false,
    hardStop: false,
    answering: false,
    wrapSent: false,
    turnId: '',
    feedback: null,
    error: null,
  };
}

export type OralAction =
  | { type: 'begin_prep'; options: readonly [string, string]; requestId: string }
  | { type: 'choose'; stimulusId: string }
  | { type: 'notes'; text: string }
  | { type: 'prep_tick'; elapsedSec: number }
  /** Start Part 1 (early, or when the preparation time ran out). SL: `stimulus` is the chosen one. */
  | { type: 'start_presentation'; stimulus: VisualStimulus; part3Question: Part3Question }
  /** HL: the chosen extract (the pool the screen drew from the learner's library). */
  | { type: 'start_presentation_extract'; extract: { id: string } & OralExtractBody; part3Question: Part3Question }
  | { type: 'tick'; part: Part; elapsedSec: number }
  | { type: 'answering'; value: boolean }
  | { type: 'presentation_submit'; text: string; turnId: string }
  | { type: 'examiner_done' }
  | { type: 'candidate_submit'; text: string; turnId: string }
  | { type: 'turn_ok'; response: OralTurnResponse }
  | { type: 'turn_failed'; error: Omit<SessionError, 'retry'> }
  | { type: 'end_now' }
  /** After a limit error mid-oral: judge what was said so far instead of losing it. */
  | { type: 'feedback_so_far' }
  | { type: 'feedback_ok'; feedback: OralFeedbackResponse }
  | { type: 'feedback_failed'; error: Omit<SessionError, 'retry'> }
  | { type: 'retry' }
  | { type: 'reset' };

const IN_DISCUSSION: readonly Phase[] = ['examiner_speaking', 'candidate_turn', 'waiting', 'wrapping'];
const IN_ORAL: readonly Phase[] = ['presentation', 'interlude', ...IN_DISCUSSION];
export const isInOral = (phase: Phase): boolean => IN_ORAL.includes(phase);
export const isInDiscussion = (phase: Phase): boolean => IN_DISCUSSION.includes(phase);

const withDuration = (state: OralState): OralState['durations'] => {
  const d = { ...state.durations };
  const sec = Math.round(state.elapsedSec);
  if (state.part === 'part1') d.presentation = sec;
  else if (state.part === 'part2') d.part2 = sec;
  else d.part3 = sec;
  return d;
};

/** Part 2 is over: into Part 3 on the bank question (the signal line + the question, no API call). */
function enterPart3(state: OralState): OralState {
  const q = state.part3Question;
  if (!q) return { ...state, phase: 'feedback_loading', durations: withDuration(state), error: null };
  return {
    ...state,
    phase: 'examiner_speaking',
    part: 'part3',
    durations: withDuration(state),
    themeId: q.themeId,
    themesCovered: state.themesCovered.includes(q.themeId) ? state.themesCovered : [...state.themesCovered, q.themeId],
    openingQuestion: q.fr,
    history: [...state.history, { speaker: 'examiner', part: 'part3', text: `${PART3_INTRO_LINE} ${q.fr}` }],
    elapsedSec: 0,
    closing: false,
    forceEnd: false,
    hardStop: false,
    answering: false,
    wrapSent: false,
    error: null,
  };
}

/** The current discussion part is over: Part 2 → Part 3, Part 3 → feedback. */
function endPart(state: OralState): OralState {
  return state.part === 'part2'
    ? enterPart3(state)
    : { ...state, phase: 'feedback_loading', durations: withDuration(state), error: null };
}

/** True once the lower bound has passed: the next turn asks the examiner to close. */
export const shouldWrapUp = (state: OralState): boolean => state.part !== 'part1' && (state.elapsedSec >= partBounds(state.level, state.part).minSec || state.forceEnd);

export function oralReducer(state: OralState, action: OralAction): OralState {
  switch (action.type) {
    case 'begin_prep':
      if (state.phase !== 'setup') return state;
      return { ...initialState(state.level), phase: 'prep', options: action.options, requestId: action.requestId };
    case 'choose':
      return state.phase === 'prep' && state.options?.includes(action.stimulusId) ? { ...state, chosenId: action.stimulusId } : state;
    case 'notes':
      return state.phase === 'prep' ? { ...state, notes: capNotes(action.text) } : state;
    case 'prep_tick': {
      if (state.phase !== 'prep') return state;
      const prepElapsedSec = Math.max(state.prepElapsedSec, action.elapsedSec);
      return { ...state, prepElapsedSec, prepExpired: prepElapsedSec >= prepSeconds(state.level) };
    }
    case 'start_presentation': {
      if (state.phase !== 'prep' || state.level !== 'SL') return state;
      const s = action.stimulus;
      const q = action.part3Question;
      if (q.themeId === s.themeId) return state; // never open Part 3 on the stimulus's theme
      return {
        ...state,
        phase: 'presentation',
        part: 'part1',
        chosenId: s.id,
        material: { kind: 'stimulus', id: s.id, theme_id: s.themeId, description: s.appAlt.slice(0, 500), place: s.appPlace.slice(0, 80) },
        themeId: s.themeId,
        themesCovered: [s.themeId],
        part3Question: q,
        elapsedSec: 0,
        presentationCut: false,
        answering: false,
        error: null,
      };
    }
    case 'start_presentation_extract': {
      if (state.phase !== 'prep' || state.level !== 'HL') return state;
      const e = action.extract;
      if (!state.options?.includes(e.id)) return state;
      return {
        ...state,
        phase: 'presentation',
        part: 'part1',
        chosenId: e.id,
        material: { kind: 'extract', id: e.id, work_title: e.work_title.slice(0, MAX_TITLE_CHARS), author: e.author.slice(0, MAX_AUTHOR_CHARS), text: e.text.slice(0, MAX_TEXT_CHARS) },
        // A literary extract has no course theme: nothing is "covered" until Part 3 opens on one.
        themesCovered: [],
        part3Question: action.part3Question,
        elapsedSec: 0,
        presentationCut: false,
        answering: false,
        error: null,
      };
    }
    case 'tick': {
      if (!isInOral(state.phase) || action.part !== state.part) return state;
      const elapsedSec = Math.max(state.elapsedSec, action.elapsedSec);
      const next = { ...state, elapsedSec };
      const { maxSec } = partBounds(state.level, state.part);
      if (elapsedSec < maxSec) return next;
      if (state.part === 'part1') return state.phase === 'presentation' ? { ...next, presentationCut: true } : next;
      if (state.phase === 'wrapping') return next;
      // Upper bound: end the part. A request in flight finishes as the closing line.
      if (state.phase === 'waiting') return { ...next, forceEnd: true };
      // Never drop an answer being recorded, transcribed or typed: hold the end until it arrives.
      if (state.phase === 'candidate_turn' && state.answering) return { ...next, forceEnd: true, hardStop: elapsedSec >= maxSec + HOLD_LIMIT_SEC };
      return endPart(next);
    }
    case 'answering': {
      if (state.phase === 'presentation') return { ...state, answering: action.value };
      if (state.phase !== 'candidate_turn') return state;
      // The held answer produced nothing (empty transcript): the part is over.
      if (!action.value && state.forceEnd) return endPart({ ...state, answering: false });
      return { ...state, answering: action.value };
    }
    case 'presentation_submit': {
      if (state.phase !== 'presentation') return state;
      // The presentation is the learner's own words; the backend reads at most 3,000 characters of it.
      return {
        ...state,
        phase: 'interlude',
        presentation: action.text.trim().slice(0, PRESENTATION_MAX_CHARS),
        durations: withDuration(state),
        part: 'part2',
        elapsedSec: 0,
        presentationCut: false,
        answering: false,
        turnId: action.turnId,
        error: null,
      };
    }
    case 'examiner_done':
      if (state.phase === 'interlude') return { ...state, phase: 'waiting', wrapSent: false, error: null };
      if (state.phase === 'examiner_speaking') return { ...state, phase: 'candidate_turn' };
      if (state.phase === 'wrapping') return endPart(state);
      return state;
    case 'candidate_submit': {
      if (state.phase !== 'candidate_turn') return state;
      const text = action.text.trim().slice(0, TEXT_MAX_CHARS);
      if (!text) return state;
      const history: OralLineState[] = [...state.history, { speaker: 'candidate', part: state.part as 'part2' | 'part3', text }];
      // Time ran out while this answer was being given: keep it and end the part (no more examiner).
      if (state.forceEnd) return endPart({ ...state, answering: false, history });
      return { ...state, phase: 'waiting', answering: false, history, turnId: action.turnId, wrapSent: shouldWrapUp(state), error: null };
    }
    case 'turn_ok': {
      if (state.phase !== 'waiting') return state;
      const { reply, move } = action.response;
      const closing = move === 'close' || state.wrapSent || state.forceEnd;
      // Part 2 stays on the stimulus's theme (the backend coerces any move); Part 3 follows the examiner.
      // At HL, Part 2 is on the extract and has no theme at all.
      const themeId = state.part === 'part2' ? state.themeId : action.response.theme_id;
      const noTheme = state.part === 'part2' && state.material?.kind === 'extract';
      return {
        ...state,
        phase: closing ? 'wrapping' : 'examiner_speaking',
        closing,
        themeId,
        themesCovered: noTheme || state.themesCovered.includes(themeId) ? state.themesCovered : [...state.themesCovered, themeId],
        history: [...state.history, { speaker: 'examiner', part: state.part as 'part2' | 'part3', text: reply }],
      };
    }
    case 'turn_failed':
      if (state.phase !== 'waiting') return state;
      return { ...state, phase: 'error', error: { ...action.error, retry: 'turn' } };
    case 'feedback_so_far':
      return state.phase === 'error' && state.error?.retry === 'turn'
        ? { ...state, phase: 'feedback_loading', durations: withDuration(state), error: null }
        : state;
    case 'end_now':
      // The presentation has its own "Finish" (it carries the text); this ends a discussion early.
      if (!isInDiscussion(state.phase)) return state;
      return { ...state, phase: 'feedback_loading', durations: withDuration(state), error: null };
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

/** The lines of the part in progress (earlier parts reach the examiner as the stimulus and presentation). */
const partLines = (state: OralState): OralLineState[] => state.history.filter((l) => l.part === state.part);

/** The request for the turn in flight (`phase === 'waiting'`). History excludes the answer being sent; Part 2's opening has none. */
export function turnRequest(state: OralState): OralTurnRequest {
  const lines = partLines(state);
  const last = lines[lines.length - 1];
  const prior = last?.speaker === 'candidate' ? lines.slice(0, -1) : lines;
  const part = state.part === 'part3' ? 'part3' : 'part2';
  const m = state.material;
  // HL Part 2 is on the extract: no theme_id (the backend ignores it) and no themes covered yet.
  const noTheme = part === 'part2' && m?.kind === 'extract';
  return {
    turn_id: state.turnId,
    level: state.level,
    part,
    ...(noTheme ? {} : { theme_id: state.themeId }),
    opening_question: part === 'part3' ? state.openingQuestion : '',
    history: prior.slice(-TURN_HISTORY_MAX).map(({ speaker, text }) => ({ speaker, text })),
    candidate_transcript: last?.speaker === 'candidate' ? last.text : '',
    elapsed_sec: Math.round(state.elapsedSec),
    themes_covered: state.themesCovered,
    wrap_up: state.wrapSent || state.forceEnd,
    ...materialBody(m),
    presentation: state.presentation,
  };
}

/** Exactly one of `stimulus` (SL) / `extract` (HL), never both: the backend refuses the wrong one for the level. */
function materialBody(m: OralMaterial | null): { stimulus?: OralStimulusBody; extract?: OralExtractBody } {
  if (!m) return {};
  return m.kind === 'stimulus'
    ? { stimulus: { theme_id: m.theme_id, description: m.description, place: m.place } }
    : { extract: { work_title: m.work_title, author: m.author, text: m.text } };
}

export function feedbackRequest(state: OralState, edition: 'LB2020' = 'LB2020'): OralFeedbackRequest {
  if (!state.material) throw new Error('No stimulus or extract chosen');
  if (state.material.kind !== (state.level === 'HL' ? 'extract' : 'stimulus')) throw new Error('The material does not match the level');
  const d = state.durations;
  return {
    request_id: state.requestId,
    level: state.level,
    part: 'full',
    edition,
    transcript: state.history.slice(-FULL_LINES_MAX).map(({ speaker, text, part }) => ({ speaker, text, part })),
    duration_sec: d.presentation + d.part2 + d.part3,
    themes_covered: state.themesCovered,
    ...materialBody(state.material),
    presentation: state.presentation,
    durations: { presentation_sec: d.presentation, part2_sec: d.part2, part3_sec: d.part3 },
  };
}

export const candidateTurnCount = (state: OralState): number => state.history.filter((l) => l.speaker === 'candidate').length;

/** The line the examiner speaks / the screen shows now. */
export function examinerLine(state: OralState): string {
  if (state.phase === 'interlude') return PART1_END_LINE;
  return [...state.history].reverse().find((l) => l.speaker === 'examiner')?.text ?? '';
}
