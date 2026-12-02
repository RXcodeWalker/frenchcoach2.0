import type { LiveQuestion } from './types';
import { LIMITS } from './validate';

/**
 * "Paste your word list": a teacher's vocabulary list becomes a game in one step.
 * One pair per line — `le chat = the cat`, `le chat - the cat`, `le chat ; the cat` or a
 * spreadsheet's tab. The French is the left side unless the teacher flips it. Pure and seeded.
 */
export interface WordPair {
  french: string;
  english: string;
}

export type WordListMode = 'tap-fr-en' | 'tap-en-fr' | 'say' | 'mix';

export const WORD_LIST_MODES: { id: WordListMode; label: string; hint: string }[] = [
  { id: 'mix', label: 'Mix', hint: 'Tap questions both ways, with every third one said aloud.' },
  { id: 'tap-fr-en', label: 'French → English', hint: 'See the French, tap the meaning.' },
  { id: 'tap-en-fr', label: 'English → French', hint: 'See the English, tap the French.' },
  { id: 'say', label: 'Say it', hint: 'See the English, say (or type) the French.' },
];

const SEPARATORS = ['\t', ' = ', '=', ' – ', ' — ', ' - ', ';', ' : '];

export function parseWordList(text: string, frenchFirst = true): { pairs: WordPair[]; skipped: string[] } {
  const pairs: WordPair[] = [];
  const skipped: string[] = [];
  const seen = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim();
    if (!line) continue;
    const sep = SEPARATORS.find((s) => line.includes(s));
    if (!sep) {
      skipped.push(line);
      continue;
    }
    const at = line.indexOf(sep);
    const left = line.slice(0, at).trim();
    const right = line.slice(at + sep.length).trim();
    if (!left || !right || left.length > LIMITS.choice || right.length > LIMITS.choice) {
      skipped.push(line);
      continue;
    }
    const pair = frenchFirst ? { french: left, english: right } : { french: right, english: left };
    const key = pair.french.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push(pair);
  }
  return { pairs, skipped };
}

/** Small seeded PRNG (mulberry32) so a word list always builds the same game. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Up to three wrong options from the other pairs, closest in length first (harder to guess). */
function distractors(pairs: readonly WordPair[], index: number, side: keyof WordPair, rand: () => number): string[] {
  const target = pairs[index][side];
  const others = pairs
    .filter((_, i) => i !== index)
    .map((p) => p[side])
    .filter((v, i, all) => v.toLowerCase() !== target.toLowerCase() && all.findIndex((w) => w.toLowerCase() === v.toLowerCase()) === i);
  const byLength = shuffled(others, rand).sort((a, b) => Math.abs(a.length - target.length) - Math.abs(b.length - target.length));
  return byLength.slice(0, 3);
}

function choiceQuestion(prompt: string, right: string, wrong: string[], rand: () => number): LiveQuestion {
  const choices = shuffled([right, ...wrong], rand);
  return { kind: 'choice', prompt, choices, answer: choices.indexOf(right) };
}

export function buildWordListQuestions(pairs: readonly WordPair[], mode: WordListMode): LiveQuestion[] {
  const rand = seededRandom(hash(pairs.map((p) => `${p.french}|${p.english}`).join('\n')));
  const list = pairs.slice(0, LIMITS.questions);
  return list.map((pair, i): LiveQuestion => {
    const kind: Exclude<WordListMode, 'mix'> =
      mode !== 'mix' ? mode : i % 3 === 2 ? 'say' : i % 2 === 0 ? 'tap-fr-en' : 'tap-en-fr';
    const enoughForTap = pairs.length >= 2;
    if (kind === 'say' || !enoughForTap) {
      return { kind: 'say', prompt: pair.english, accept: [pair.french] };
    }
    if (kind === 'tap-fr-en') return choiceQuestion(pair.french, pair.english, distractors(pairs, i, 'english', rand), rand);
    return choiceQuestion(pair.english, pair.french, distractors(pairs, i, 'french', rand), rand);
  });
}

/** Pick `count` questions (all when null), shuffled or in deck order. */
export function pickQuestions(questions: readonly LiveQuestion[], count: number | null, shuffle: boolean, seed = Date.now()): LiveQuestion[] {
  const ordered = shuffle ? shuffled(questions, seededRandom(seed)) : [...questions];
  return ordered.slice(0, count === null ? LIMITS.questions : Math.min(count, LIMITS.questions));
}
