import { liveNorm } from './norm';
import type { LiveQuestion } from './types';

/**
 * The limits the backend's `_live_questions_valid` enforces, checked before a request so the
 * editor can say what is wrong. Keep the numbers in step with the migration.
 */
export const LIMITS = {
  questions: 60,
  prompt: 200,
  choice: 120,
  minChoices: 2,
  maxChoices: 4,
  accept: 120,
  maxAccept: 8,
  note: 240,
  title: 80,
} as const;

export interface QuestionProblem {
  index: number;
  message: string;
}

export function questionProblem(q: LiveQuestion): string | null {
  if (!q.prompt.trim()) return 'Write the question.';
  if (q.prompt.trim().length > LIMITS.prompt) return `Keep the question under ${LIMITS.prompt} characters.`;
  if (q.note && q.note.length > LIMITS.note) return `Keep the note under ${LIMITS.note} characters.`;
  if (q.kind === 'choice') {
    if (q.choices.length < LIMITS.minChoices || q.choices.length > LIMITS.maxChoices) return 'Give 2 to 4 choices.';
    if (q.choices.some((c) => !c.trim())) return 'Fill in every choice (or remove the empty one).';
    if (q.choices.some((c) => c.trim().length > LIMITS.choice)) return `Keep each choice under ${LIMITS.choice} characters.`;
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) return 'Mark the right choice.';
    const seen = new Set(q.choices.map((c) => c.trim().toLowerCase()));
    if (seen.size !== q.choices.length) return 'Two choices are the same.';
    return null;
  }
  if (q.accept.length < 1) return 'Add at least one accepted answer.';
  if (q.accept.length > LIMITS.maxAccept) return `Up to ${LIMITS.maxAccept} accepted answers.`;
  if (q.accept.some((a) => a.length > LIMITS.accept)) return `Keep each answer under ${LIMITS.accept} characters.`;
  if (q.accept.some((a) => liveNorm(a) === '')) return 'An accepted answer needs letters or numbers.';
  return null;
}

export function deckProblems(questions: readonly LiveQuestion[]): QuestionProblem[] {
  const out: QuestionProblem[] = [];
  if (questions.length === 0) out.push({ index: -1, message: 'Add at least one question.' });
  if (questions.length > LIMITS.questions) out.push({ index: -1, message: `A game has at most ${LIMITS.questions} questions.` });
  questions.forEach((q, index) => {
    const message = questionProblem(q);
    if (message) out.push({ index, message });
  });
  return out;
}

/** The trimmed copy that is sent to the server (no empty notes, no stray spaces). */
export function cleanQuestion(q: LiveQuestion): LiveQuestion {
  const note = q.note?.trim() ? q.note.trim() : undefined;
  if (q.kind === 'choice') {
    return { kind: 'choice', prompt: q.prompt.trim(), choices: q.choices.map((c) => c.trim()), answer: q.answer, ...(note ? { note } : {}) };
  }
  return { kind: 'say', prompt: q.prompt.trim(), accept: q.accept.map((a) => a.trim()).filter(Boolean), ...(note ? { note } : {}) };
}
