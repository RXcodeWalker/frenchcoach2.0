/**
 * session.ts — a Paper 2 listening sitting's answers and their check, for the screen (`ibdp §6`).
 * Answers live only in memory (nothing is saved). Checking is `checker.ts`: deterministic, this app's own
 * answer key under the IB's published marking rules — never an IB mark, grade or band.
 */
import type { ListeningItem, ListeningSpeaker, ListeningText } from '../../../data/ibdp/listeningTypes';
import { buildLexicon, checkItem, type ListeningResponse } from './checker';

/** short-answer / gap-fill: the typed text; who-says-what: a speaker id or `both`; multiple choice: 0–2; choose-n-true: picked indexes. */
export type ItemAnswer = string | number | readonly number[] | null;
export type Answers = Readonly<Record<string, ItemAnswer>>;

export type ItemVerdict = 'right' | 'wrong' | 'partly';

export interface ItemOutcome {
  item: ListeningItem;
  answer: ItemAnswer;
  marks: number;
  max: number;
  verdict: ItemVerdict;
  /** Checker reason code (`accepted`, `no_match`, …). */
  reason: string;
}

export interface TextOutcome {
  text: ListeningText;
  outcomes: ItemOutcome[];
}

export interface SetOutcome {
  texts: TextOutcome[];
  marks: number;
  max: number;
}

export function emptyAnswer(item: ListeningItem): ItemAnswer {
  switch (item.kind) {
    case 'short-answer':
    case 'gap-fill':
      return '';
    case 'choose-n-true':
      return [];
    default:
      return null;
  }
}

/** How many of the choose-n-true statements may be ticked: the item's marks. */
export function pickCap(item: ListeningItem): number {
  return item.kind === 'choose-n-true' ? item.marks : 0;
}

export function checkOne(item: ListeningItem, answer: ItemAnswer | undefined, speakers: readonly ListeningSpeaker[] = [], lexicon?: ReadonlySet<string>): ItemOutcome {
  const value = answer === undefined ? emptyAnswer(item) : answer;
  // Only the first `marks` picks of a choose-n-true count (the screen caps it too).
  const response = item.kind === 'choose-n-true' && Array.isArray(value) ? value.slice(0, item.marks) : value;
  const r = checkItem(item, response as ListeningResponse, speakers, lexicon);
  return {
    item,
    answer: value,
    marks: r.marks,
    max: r.max,
    verdict: r.verdict,
    reason: r.reason,
  };
}

export function checkSetAnswers(texts: readonly ListeningText[], answers: Answers): SetOutcome {
  // The same path as `checkText` (its lexicon is what refuses a slip that is another real word of the text).
  const out: TextOutcome[] = texts.map((text) => {
    const lexicon = buildLexicon(text);
    return { text, outcomes: text.items.map((item) => checkOne(item, answers[item.id], text.speakers, lexicon)) };
  });
  const all = out.flatMap((t) => t.outcomes);
  return { texts: out, marks: all.reduce((n, o) => n + o.marks, 0), max: all.reduce((n, o) => n + o.max, 0) };
}

const REASONS: Record<string, string> = {
  accepted: 'Your answer matches the answer key.',
  spelling_accepted: 'Accepted: the spelling is a little off, but it still reads as the right French word.',
  incomplete: 'Part of the expected answer is missing, so it earns no mark.',
  shifts_meaning: 'Your answer adds something that shifts the focus or changes the meaning, so it earns no mark.',
  too_long: 'The answer is too long and loses its focus on what was asked.',
  not_french: 'Answers must be written in French.',
  no_match: "This doesn't match the answer key.",
  blank: 'No answer was given.',
  grammar_gap: 'In a gap-fill the word has to fit the gap grammatically.',
};

export function reasonText(code: string): string {
  return REASONS[code] ?? "This doesn't match the answer key.";
}

/** How « both speakers » reads on a who-says-what item and its model answer. */
export const BOTH_LABEL = 'les deux';

const letter = (i: number) => String.fromCharCode(65 + i);

function speakerLabel(text: ListeningText, id: string): string {
  return id === 'both' ? BOTH_LABEL : (text.speakers.find((s) => s.id === id)?.label ?? id);
}

/** The learner's answer as words, for the results. */
export function answerText(item: ListeningItem, text: ListeningText, answer: ItemAnswer): string {
  switch (item.kind) {
    case 'short-answer':
    case 'gap-fill':
      return typeof answer === 'string' && answer.trim() !== '' ? answer.trim() : 'No answer';
    case 'who-says-what':
      return typeof answer === 'string' ? speakerLabel(text, answer) : 'No answer';
    case 'multiple-choice-abc':
      return typeof answer === 'number' ? `${letter(answer)}. ${item.options[answer]}` : 'No answer';
    case 'choose-n-true':
      return Array.isArray(answer) && answer.length > 0 ? answer.map((i) => `${i + 1}`).join(', ') : 'No statements chosen';
  }
}

/** The answer key's model answer, for the results. */
export function modelText(item: ListeningItem, text: ListeningText): string {
  switch (item.kind) {
    case 'short-answer':
    case 'gap-fill':
      return item.appModel;
    case 'who-says-what':
      return speakerLabel(text, item.answer);
    case 'multiple-choice-abc':
      return `${letter(item.answer)}. ${item.options[item.answer]}`;
    case 'choose-n-true':
      return item.answer.map((i) => `${i + 1}`).join(', ');
  }
}

/**
 * The transcript lines an item is about, for the highlight in the revealed transcript: the item's own
 * `appLines` (where its answer is heard), kept to lines the text really has.
 */
export function answerLines(text: ListeningText, item: ListeningItem): number[] {
  return item.appLines.filter((i) => Number.isInteger(i) && i >= 0 && i < text.lines.length);
}
