/**
 * Live examiner (prototype) — the conversation itself: which question we are
 * on, what the learner has said, and what the examiner says next. Pure; the
 * hook only speaks `say` and listens.
 */
import { decideReaction, type QuestionProgress, type Reaction } from './reactions';

export interface LiveTurn {
  questionIndex: number;
  /** What the examiner said that this turn answers. */
  prompt: string;
  /** The learner's captions for this turn. */
  answer: string;
  reaction: Reaction;
  /** ms from the learner's last voice to the examiner deciding to speak. */
  decideMs: number | null;
  /** The learner cut the examiner off to give this answer. */
  bargedIn: boolean;
}

export interface ConversationState {
  questions: readonly string[];
  index: number;
  /** The line the learner is answering now. */
  currentPrompt: string;
  progress: QuestionProgress;
  /** Everything said on the current question before this turn. */
  soFar: string;
  turns: LiveTurn[];
  done: boolean;
}

export const OPENING_LINE = 'Bonjour ! On va parler un peu.';
export const CLOSING_LINE = 'Merci, c’est fini. Au revoir !';

export function startConversation(questions: readonly string[]): { state: ConversationState; say: string[] } {
  const first = questions[0] ?? '';
  return {
    state: {
      questions,
      index: 0,
      currentPrompt: first,
      progress: { followUps: 0, repeats: 0, used: [], acknowledgements: 0 },
      soFar: '',
      turns: [],
      done: questions.length === 0,
    },
    say: questions.length === 0 ? [CLOSING_LINE] : [OPENING_LINE, first],
  };
}

export function answerTurn(
  state: ConversationState,
  answer: string,
  meta: { decideMs: number | null; bargedIn: boolean },
): { state: ConversationState; say: string[] } {
  if (state.done) return { state, say: [] };
  const reaction = decideReaction(answer, state.progress, state.soFar);
  const turn: LiveTurn = { questionIndex: state.index, prompt: state.currentPrompt, answer, reaction, ...meta };
  const turns = [...state.turns, turn];

  if (reaction.action === 'followUp') {
    return {
      state: {
        ...state,
        turns,
        currentPrompt: reaction.line,
        soFar: `${state.soFar} ${answer}`.trim(),
        progress: { ...state.progress, followUps: state.progress.followUps + 1, used: [...state.progress.used, reaction.line] },
      },
      say: [reaction.line],
    };
  }

  if (reaction.action === 'repeat') {
    return {
      state: { ...state, turns, progress: { ...state.progress, repeats: state.progress.repeats + 1 } },
      say: [state.currentPrompt],
    };
  }

  const nextIndex = state.index + 1;
  const acknowledgements = state.progress.acknowledgements + (reaction.line ? 1 : 0);
  const lead = reaction.line ? [reaction.line] : [];
  if (nextIndex >= state.questions.length) {
    return {
      state: { ...state, turns, done: true, progress: { ...state.progress, acknowledgements } },
      say: [...lead, CLOSING_LINE],
    };
  }
  const question = state.questions[nextIndex];
  return {
    state: {
      ...state,
      turns,
      index: nextIndex,
      currentPrompt: question,
      soFar: '',
      progress: { followUps: 0, repeats: 0, used: [], acknowledgements },
    },
    say: [...lead, question],
  };
}
