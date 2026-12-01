/**
 * Live examiner (prototype) — what the examiner says back. Fixed French lines
 * chosen by rule from the answer kind; no AI. Every line is static authored
 * French, so it could be pre-recorded in Henri's voice later (recorded-voices
 * catalogue) and cost nothing at play time.
 */
import { classifyAnswer, type AnswerKind } from './answerSignals';

export type ReactionAction =
  /** Ask a follow-up on the same question. */
  | 'followUp'
  /** Say the question again, word for word. */
  | 'repeat'
  /** Acknowledge (optionally) and go to the next question. */
  | 'next';

export interface Reaction {
  action: ReactionAction;
  /** What the examiner says before the next question (or the follow-up itself). Empty = say nothing extra. */
  line: string;
  kind: AnswerKind;
}

export interface QuestionProgress {
  /** Follow-ups already asked on this question. */
  followUps: number;
  /** Repeats already given on this question. */
  repeats: number;
  /** Follow-up lines already used on this question (never ask the same one twice). */
  used: readonly string[];
  /** Acknowledgements given so far in the call, to rotate them. */
  acknowledgements: number;
}

/** UNVALIDATED app policy: at most this many follow-ups per question, then move on. */
export const MAX_FOLLOW_UPS = 2;
/** One verbatim repeat, like the exam (exam-conduct §8, §12). */
export const MAX_REPEATS = 1;

export const FOLLOW_UPS = {
  why: 'Pourquoi ?',
  whyNot: 'Ah bon ? Pourquoi pas ?',
  explain: 'Tu peux m’expliquer un peu plus ?',
  example: 'Tu peux me donner un exemple ?',
  more: 'Donne-moi plus de détails.',
  else: 'Et quoi d’autre ?',
} as const;

export const ACKNOWLEDGEMENTS = ['D’accord.', 'Très bien.', 'Ah, intéressant.', 'Merci.'] as const;
export const DONT_KNOW_LINE = 'Ce n’est pas grave.';
export const MOVE_ON_LINE = 'Pas de problème.';

const ORDER: Record<AnswerKind, readonly string[]> = {
  yes: [FOLLOW_UPS.why, FOLLOW_UPS.explain, FOLLOW_UPS.example],
  no: [FOLLOW_UPS.whyNot, FOLLOW_UPS.explain, FOLLOW_UPS.else],
  short: [FOLLOW_UPS.why, FOLLOW_UPS.example, FOLLOW_UPS.more],
  shortReasoned: [FOLLOW_UPS.else, FOLLOW_UPS.example, FOLLOW_UPS.more],
  developed: [],
  silent: [],
  notUnderstood: [],
  dontKnow: [],
};

function acknowledgement(progress: QuestionProgress): string {
  return ACKNOWLEDGEMENTS[progress.acknowledgements % ACKNOWLEDGEMENTS.length];
}

/**
 * The whole decision. `answer` is this turn's captions; `soFar` is everything
 * the learner has said on this question before this turn (so a "non" after a
 * developed answer still moves on).
 */
export function decideReaction(answer: string, progress: QuestionProgress, soFar = ''): Reaction {
  const kind = classifyAnswer(answer);

  if (kind === 'silent' || kind === 'notUnderstood') {
    if (progress.repeats < MAX_REPEATS) return { action: 'repeat', line: '', kind };
    return { action: 'next', line: MOVE_ON_LINE, kind };
  }
  if (kind === 'dontKnow') return { action: 'next', line: DONT_KNOW_LINE, kind };

  // Judge development on the whole answer to the question, not just this turn.
  const whole = classifyAnswer(`${soFar} ${answer}`);
  if (whole === 'developed' || kind === 'developed' || progress.followUps >= MAX_FOLLOW_UPS) {
    return { action: 'next', line: acknowledgement(progress), kind };
  }

  const line = ORDER[kind].find((l) => !progress.used.includes(l));
  if (!line) return { action: 'next', line: acknowledgement(progress), kind };
  return { action: 'followUp', line, kind };
}
