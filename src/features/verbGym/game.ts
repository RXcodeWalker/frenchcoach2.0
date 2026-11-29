import { conjugate } from '../../domain/conjugation/conjugate';
import type { Conjugation, FormId, Verb } from '../../domain/conjugation/types';
import { findVerb } from '../../data/verbs';
import type { Question, Setup } from './drill';
import { questionKey, slipId } from './drill';
import { judgeTyped, type Diagnosis, type Verdict } from './judge';
import { markSpoken } from './sound';

/**
 * Verb Gym's rules for a run: pure, no clock, no `Math.random`. A run never
 * ends by itself; the learner ends it. Nothing here touches XP.
 *
 * An answer is worth 10 points (5 with a hint). A missing accent is half. A
 * clean answer in a row adds a streak bonus of up to 5. A slip is worth
 * nothing — and nothing is taken away.
 */

export const POINTS = { correct: 10, accent: 5, hintedCorrect: 5, hintedAccent: 2 } as const;
export const STREAK_BONUS_CAP = 5;
/** A run needs this many answers before it earns stars or a personal best. */
export const MIN_ANSWERS = 10;

export type Outcome = Verdict | 'skipped';

export interface Attempt {
  q: Question;
  outcome: Outcome;
  /** What was typed, said or picked (never stored beyond the run). */
  given: string;
  points: number;
  hinted: boolean;
  /** A spoken answer accepted because the endings sound alike. */
  bySound: boolean;
  diagnoses: Diagnosis[];
  /** The accepted spelling that was matched, or the nearest. */
  expected: string;
}

export type Phase = 'answering' | 'feedback';

export interface Run {
  setup: Setup;
  current: Question;
  phase: Phase;
  attempts: Attempt[];
  /** Clean answers in a row (a hint, a slip or a skip ends it). */
  streak: number;
  bestStreak: number;
  score: number;
  /** The hint was used on the current question. */
  hinted: boolean;
  /** Times the current line was played (hear modes). */
  plays: number;
}

export function startRun(setup: Setup, first: Question): Run {
  return { setup, current: first, phase: 'answering', attempts: [], streak: 0, bestStreak: 0, score: 0, hinted: false, plays: 0 };
}

export const currentVerb = (run: Run): Verb => {
  const v = findVerb(run.current.inf);
  if (!v) throw new Error(`unknown verb ${run.current.inf}`);
  return v;
};

export function currentAnswer(run: Run): Conjugation {
  const c = conjugate(currentVerb(run), run.current.form, run.current.subject);
  if (!c) throw new Error(`no form ${run.current.form} for ${run.current.inf}`);
  return c;
}

/** The first letters of the answer: the hint. */
export function hintFor(answer: Conjugation): string {
  const word = answer.answer;
  const keep = Math.max(1, Math.min(3, Math.floor(word.length / 3)));
  return `${word.slice(0, keep)}…`;
}

function settle(run: Run, attempt: Omit<Attempt, 'points' | 'hinted'>): Run {
  const { outcome } = attempt;
  const hinted = run.hinted;
  let points = 0;
  let streak = run.streak;
  if (outcome === 'correct') {
    points = hinted ? POINTS.hintedCorrect : POINTS.correct + Math.min(run.streak, STREAK_BONUS_CAP);
    streak = hinted ? run.streak : run.streak + 1;
  } else if (outcome === 'accent') {
    points = hinted ? POINTS.hintedAccent : POINTS.accent;
  } else {
    streak = 0;
  }
  return {
    ...run,
    phase: 'feedback',
    attempts: [...run.attempts, { ...attempt, points, hinted }],
    streak,
    bestStreak: Math.max(run.bestStreak, streak),
    score: run.score + points,
  };
}

export function answerTyped(run: Run, input: string): Run {
  if (run.phase !== 'answering') return run;
  const verb = currentVerb(run);
  const expected = currentAnswer(run);
  const { mark, diagnoses } = judgeTyped(verb, run.current.form, run.current.subject, input, expected);
  return settle(run, { q: run.current, outcome: mark.verdict, given: input, bySound: false, diagnoses, expected: mark.expected });
}

export function answerSpoken(run: Run, transcript: string): Run {
  if (run.phase !== 'answering') return run;
  const verb = currentVerb(run);
  const expected = currentAnswer(run);
  const spoken = markSpoken(expected, transcript);
  if (spoken.heard) {
    return settle(run, { q: run.current, outcome: 'correct', given: transcript, bySound: spoken.bySound, diagnoses: [], expected: expected.answer });
  }
  // What was said may be another real form of the verb: say which.
  const { diagnoses } = judgeTyped(verb, run.current.form, run.current.subject, transcript, expected);
  return settle(run, { q: run.current, outcome: 'wrong', given: transcript, bySound: false, diagnoses, expected: expected.answer });
}

export function answerChoice(run: Run, choiceId: string): Run {
  if (run.phase !== 'answering') return run;
  const right = choiceId === run.current.correctId;
  const label = run.current.options?.find(o => o.id === choiceId)?.label ?? choiceId;
  return settle(run, { q: run.current, outcome: right ? 'correct' : 'wrong', given: label, bySound: false, diagnoses: [], expected: expected(run) });
}

function expected(run: Run): string {
  return run.current.options?.find(o => o.id === run.current.correctId)?.label ?? currentAnswer(run).answer;
}

export function skip(run: Run): Run {
  if (run.phase !== 'answering') return run;
  return settle(run, { q: run.current, outcome: 'skipped', given: '', bySound: false, diagnoses: [], expected: expected(run) });
}

export function takeHint(run: Run): Run {
  return run.phase === 'answering' ? { ...run, hinted: true } : run;
}

export function recordPlay(run: Run): Run {
  return { ...run, plays: run.plays + 1 };
}

/** Moves to the next question. */
export function advance(run: Run, next: Question): Run {
  return { ...run, current: next, phase: 'answering', hinted: false, plays: 0 };
}

// ── the summary ─────────────────────────────────────────────────────────────

const CREDIT: Record<Outcome, number> = { correct: 1, accent: 0.5, close: 0, wrong: 0, skipped: 0 };
export const creditOf = (o: Outcome): number => CREDIT[o];

export interface FormTally {
  form: FormId;
  n: number;
  credit: number;
}

export interface Summary {
  answered: number;
  right: number;
  accuracy: number;
  score: number;
  bestStreak: number;
  stars: 0 | 1 | 2 | 3;
  /** Whether the run is long enough for stars and a best. */
  counts: boolean;
  byForm: FormTally[];
  /** Questions missed, one per (verb, form), newest last. */
  slips: Attempt[];
}

export function summarise(run: Run): Summary {
  const answered = run.attempts.length;
  const credit = run.attempts.reduce((n, a) => n + CREDIT[a.outcome], 0);
  const accuracy = answered ? credit / answered : 0;
  const counts = answered >= MIN_ANSWERS;
  const stars = !counts ? 0 : accuracy >= 0.9 ? 3 : accuracy >= 0.75 ? 2 : accuracy >= 0.5 ? 1 : 0;

  const tally = new Map<FormId, FormTally>();
  for (const a of run.attempts) {
    const t = tally.get(a.q.form) ?? { form: a.q.form, n: 0, credit: 0 };
    t.n += 1;
    t.credit += CREDIT[a.outcome];
    tally.set(a.q.form, t);
  }

  const slips = new Map<string, Attempt>();
  for (const a of run.attempts) {
    const key = slipId(a.q.inf, a.q.form);
    if (a.outcome === 'correct') slips.delete(key);
    else if (a.outcome !== 'accent') slips.set(key, a);
  }

  return {
    answered,
    right: run.attempts.filter(a => a.outcome === 'correct').length,
    accuracy,
    score: run.score,
    bestStreak: run.bestStreak,
    stars,
    counts,
    byForm: [...tally.values()].sort((a, b) => b.n - a.n),
    slips: [...slips.values()],
  };
}

export { questionKey };
