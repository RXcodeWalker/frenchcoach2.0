/**
 * Live examiner (prototype) — when has the learner finished speaking, and are
 * they talking over the examiner? A pure state machine fed ~20 times a second
 * with the mic level and the live captions. No AI: voice activity is the mic
 * level, and "finished?" is a silence length that depends on the last words
 * heard (a bare "oui." ends fast; "…parce que" waits).
 *
 * All timings are UNVALIDATED starting points, to be tuned on real speech.
 */
import { endsMidThought, isClosedAnswer } from './answerSignals';

export interface TurnConfig {
  /** Mic level (0–1, `useMicLevel`'s smoothed level) counted as voice. */
  voiceLevel: number;
  /** Voice must last this long before it counts as the learner starting (ignores clicks). */
  minVoiceMs: number;
  /** Silence that ends an ordinary answer. */
  endSilenceMs: number;
  /** Silence that ends a closed answer ("oui", "non", "je ne sais pas"). */
  endSilenceClosedMs: number;
  /** Silence allowed when the captions end mid-thought ("…et", "…parce que", "…euh"). */
  endSilenceHoldMs: number;
  /** No voice at all for this long after the question → treat as no answer. */
  noResponseMs: number;
  /** Louder than this, while the examiner talks, counts as the learner cutting in. */
  bargeInLevel: number;
  /** …for at least this long. */
  bargeInMs: number;
}

export const DEFAULT_TURN_CONFIG: TurnConfig = {
  voiceLevel: 0.14,
  minVoiceMs: 150,
  endSilenceMs: 1300,
  endSilenceClosedMs: 650,
  endSilenceHoldMs: 2600,
  noResponseMs: 9000,
  bargeInLevel: 0.3,
  bargeInMs: 280,
};

export interface TurnState {
  /** When the learner's turn opened (the examiner stopped talking). */
  openedAt: number;
  /** When sustained voice was first heard, or null. */
  speechStartAt: number | null;
  /** Start of the current run of voice (to apply minVoiceMs), or null. */
  voiceRunStart: number | null;
  /** Last moment voice (or a caption change) was seen. */
  lastVoiceAt: number | null;
  /** Captions at the last tick, to see them change. */
  lastTranscript: string;
}

export type TurnEvent = 'speechStart' | 'turnEnd' | 'noResponse' | null;

export function openTurn(now: number): TurnState {
  return { openedAt: now, speechStartAt: null, voiceRunStart: null, lastVoiceAt: null, lastTranscript: '' };
}

/** The silence that ends the turn, given what has been said so far. */
export function endSilenceFor(transcript: string, config: TurnConfig = DEFAULT_TURN_CONFIG): number {
  if (isClosedAnswer(transcript)) return config.endSilenceClosedMs;
  if (endsMidThought(transcript)) return config.endSilenceHoldMs;
  return config.endSilenceMs;
}

export function tickTurn(
  state: TurnState,
  input: { now: number; level: number; transcript: string },
  config: TurnConfig = DEFAULT_TURN_CONFIG,
): { state: TurnState; event: TurnEvent } {
  const { now, level, transcript } = input;
  const next: TurnState = { ...state };
  let event: TurnEvent = null;

  const loud = level >= config.voiceLevel;
  // A caption change is voice too: the recogniser hears speech the level meter can miss.
  const captionsMoved = transcript.trim() !== state.lastTranscript.trim() && transcript.trim().length > 0;
  next.lastTranscript = transcript;

  if (loud) {
    next.voiceRunStart = state.voiceRunStart ?? now;
    if (now - next.voiceRunStart >= config.minVoiceMs) next.lastVoiceAt = now;
  } else {
    next.voiceRunStart = null;
  }
  if (captionsMoved) next.lastVoiceAt = now;

  if (next.speechStartAt === null && next.lastVoiceAt !== null) {
    next.speechStartAt = next.lastVoiceAt;
    event = 'speechStart';
  }

  if (next.speechStartAt === null) {
    if (now - state.openedAt >= config.noResponseMs) event = 'noResponse';
    return { state: next, event };
  }

  // Only end on captions: the level alone can't tell a cough from "oui".
  if (event === null && transcript.trim().length > 0 && next.lastVoiceAt !== null) {
    if (now - next.lastVoiceAt >= endSilenceFor(transcript, config)) event = 'turnEnd';
  }
  // Voice but the recogniser never produced a word: give up eventually.
  if (event === null && transcript.trim().length === 0 && next.lastVoiceAt !== null && now - next.lastVoiceAt >= config.noResponseMs) {
    event = 'noResponse';
  }
  return { state: next, event };
}

export interface BargeInState {
  runStart: number | null;
}

/** True once the learner has been louder than `bargeInLevel` for `bargeInMs` while the examiner talks. */
export function tickBargeIn(
  state: BargeInState,
  input: { now: number; level: number },
  config: TurnConfig = DEFAULT_TURN_CONFIG,
): { state: BargeInState; bargeIn: boolean } {
  if (input.level < config.bargeInLevel) return { state: { runStart: null }, bargeIn: false };
  const runStart = state.runStart ?? input.now;
  return { state: { runStart }, bargeIn: input.now - runStart >= config.bargeInMs };
}
