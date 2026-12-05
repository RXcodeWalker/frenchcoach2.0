/**
 * IB DP French B — Paper 2 listening: the deterministic answer checker (spec `ibdp §6`, `ibdp §10` row 6).
 *
 * Pure: no React, storage, network or AI. It marks a learner's answers against THIS APP's own answer
 * key (`src/data/ibdp/listeningSets.ts`) under the six published listening marking rules in
 * `LISTENING_MARKING_RULES` (paraphrased, May 2025 SL markscheme). A total is "N of 25 on this app's
 * answer key" — never an IB mark, band or grade.
 *
 * Design bias: when a match might hide a change of meaning (a reject phrase, an added negation, an
 * extra number, a fuzzy match that lands on another known word) the checker gives NO mark; honest
 * slips (missing accents, « tran », « bato », « il fesait ») earn it.
 *
 * Rule numbers below are 1-based, as in the markscheme; `RULE_IMPLEMENTATIONS` is keyed by the
 * 0-based index of `LISTENING_MARKING_RULES.rules`.
 */
import type { LISTENING_MARKING_RULES } from '../../../domain/ibdp';
import type {
  ChooseTrueItem,
  ListeningItem,
  ListeningSet,
  ListeningSpeaker,
  ListeningText,
  MultipleChoiceItem,
  WhoSaysWhatItem,
} from '../../../data/ibdp/listeningTypes';

// ─── Public types ────────────────────────────────────────────────────────────────────────────────

/** string: short-answer / gap-fill text, or a speaker id / `both`; 0|1|2: multiple choice; number[]: choose-n-true picks; null: blank. */
export type ListeningResponse = string | number | readonly number[] | null;

export type CheckVerdict = 'right' | 'wrong' | 'partly';

export type CheckReason =
  | 'accepted'
  | 'spelling_accepted'
  | 'incomplete'
  | 'shifts_meaning'
  | 'too_long'
  | 'not_french'
  | 'no_match'
  | 'blank'
  | 'grammar_gap';

export interface ItemCheck {
  itemId: string;
  marks: number;
  max: number;
  /** Derived from marks: all → right, none → wrong, some (choose-n-true only) → partly. */
  verdict: CheckVerdict;
  reason: CheckReason;
  /** The answer to show after checking. */
  model: string;
}

export interface TextCheck {
  textId: string;
  items: ItemCheck[];
  marks: number;
  max: number;
}

export interface SetCheck {
  setId: string;
  texts: TextCheck[];
  marks: number;
  max: number;
}

/** One `accept` entry written out: every part is required; each part lists all its accepted forms. */
export interface ParsedAnswerKey {
  raw: string;
  parts: ReadonlyArray<{ variants: readonly string[] }>;
}

/** Thresholds, named so the tests and the content checks read the same numbers. */
export const CHECKER_LIMITS = {
  /** Rules 1/4: an open answer may run to the key's longest form + this many words, then it is "not focused". */
  extraWordsAllowed: 12,
  /** Gap-fill: at most three words (LISTENING_ITEM_FORMATS). */
  gapFillMaxWords: 3,
  /** Rule 2: words of up to this many letters get no edit-distance tolerance. */
  noFuzzUpTo: 3,
  /** Rule 2: 4–7 letters tolerate one edit; 8 or more, two. */
  oneEditUpTo: 7,
  /** Rule 3: phonetic folding is used only when both words have at least this many letters. */
  phoneticMinLetters: 3,
  /** Rule 3: an answer whose words are at least this share English stopwords is not French. */
  englishShare: 0.5,
  /** Rule 6: an alternative may hold at most this many optional brackets. */
  maxBrackets: 6,
} as const;

// ─── Normalisation ───────────────────────────────────────────────────────────────────────────────

/** NFC, lowercase, one apostrophe, punctuation → space (letters, digits, inner ' and - kept), collapsed spaces. */
export function normaliseAnswer(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘ʼ`´]/g, "'")
    .replace(/[^\p{L}\p{N}'-]+/gu, ' ')
    .split(' ')
    .map((w) => w.replace(/^['-]+|['-]+$/g, ''))
    .filter((w) => /[\p{L}\p{N}]/u.test(w))
    .join(' ');
}

/** The words as a learner wrote them (« l'école », « grand-mère » count as one word each). */
export function rawWords(text: string): string[] {
  const n = normaliseAnswer(text);
  return n ? n.split(' ') : [];
}

/** Accents off, ligatures opened (« é » → e, « œ » → oe, « ç » → c). */
export function accentFold(word: string): string {
  return word.replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/\p{M}/gu, '');
}

const ELISIONS: Readonly<Record<string, string>> = {
  l: 'l', d: 'de', j: 'je', m: 'me', t: 'te', s: 'se', n: 'ne', c: 'ce',
  qu: 'que', jusqu: 'jusque', lorsqu: 'lorsque', puisqu: 'puisque', quoiqu: 'quoique',
};

/** Hyphens split a word; an elided prefix (« l' », « n' », « qu' ») becomes its own token; other apostrophes join (« aujourd'hui »). */
function splitWord(word: string): string[] {
  return word.split('-').flatMap((piece) => {
    const bits = piece.split("'").filter(Boolean);
    const out: string[] = [];
    while (bits.length > 1 && ELISIONS[bits[0]] !== undefined) out.push(ELISIONS[bits.shift() as string]);
    out.push(bits.join(''));
    return out;
  }).filter(Boolean);
}

// ─── French number words ↔ digits (0–100 and years) ─────────────────────────────────────────────

const UNIT_WORDS: Readonly<Record<string, number>> = {
  zero: 0, zéro: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9,
  dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16,
};
/** Includes the Belgian / Swiss forms the regional speakers use (septante, huitante, octante, nonante). */
const TENS_WORDS: Readonly<Record<string, number>> = {
  vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60,
  septante: 70, huitante: 80, octante: 80, nonante: 90,
};
const HUNDRED_WORDS = new Set(['cent', 'cents']);
const THOUSAND_WORDS = new Set(['mille', 'mil']);

const isDigits = (t: string): boolean => /^\d+$/.test(t);

const isNumberWord = (t: string): boolean =>
  t in UNIT_WORDS || t in TENS_WORDS || HUNDRED_WORDS.has(t) || THOUSAND_WORDS.has(t);

/** Adds a unit (0–16) to the running value if French allows it there (« vingt-trois », « soixante-dix », « dix-sept »). */
function addUnit(current: number, u: number): number | null {
  const low = current % 100;
  if (low === 0) return current === 0 || u > 0 ? current + u : null;
  if (low === 10 && u >= 7 && u <= 9) return current + u;
  if (low >= 20 && low % 10 === 0 && u >= 1 && u <= 9) return current + u;
  if ((low === 60 || low === 80) && u >= 10) return current + u;
  return null;
}

/** Reads the longest valid number starting at `i`; returns null when there is none (a lone « un » stays a word). */
function readNumber(tokens: readonly string[], i: number): { value: number; next: number } | null {
  let total = 0;
  let current = 0;
  let j = i;
  let used = 0;
  for (; j < tokens.length; j++) {
    const t = tokens[j];
    let nextCurrent: number | null = null;
    if (t === 'et' && used > 0 && current % 100 >= 20 && current % 10 === 0 && ['un', 'une', 'onze'].includes(tokens[j + 1])) {
      continue;
    } else if (t in UNIT_WORDS) {
      nextCurrent = addUnit(current, UNIT_WORDS[t]);
    } else if (t in TENS_WORDS) {
      const ten = TENS_WORDS[t];
      if (ten === 20 && tokens[j - 1] === 'quatre' && current % 100 === 4) nextCurrent = current + 76;
      else if (current % 100 === 0) nextCurrent = current + ten;
    } else if (HUNDRED_WORDS.has(t)) {
      if (current < 100) nextCurrent = (current || 1) * 100;
    } else if (THOUSAND_WORDS.has(t)) {
      if (total === 0 && current < 1000) {
        total = (current || 1) * 1000;
        current = 0;
        used++;
        continue;
      }
    }
    if (nextCurrent === null) break;
    current = nextCurrent;
    used++;
  }
  if (tokens[j - 1] === 'et') j--;
  if (used === 0) return null;
  if (used === 1 && (tokens[i] === 'un' || tokens[i] === 'une')) return null;
  return { value: total + current, next: j };
}

/** Rule 1 (same meaning): French number words become digits so « deux » and « 2 » are the same token. */
export function convertNumberWords(tokens: readonly string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < tokens.length; ) {
    const n = isNumberWord(tokens[i]) ? readNumber(tokens, i) : null;
    if (n) {
      out.push(String(n.value));
      i = n.next;
    } else {
      out.push(tokens[i]);
      i++;
    }
  }
  return out;
}

/**
 * Written times become the words they stand for: « 10h », « 10 h », « 10h00 », « 10:00 » → « 10 heures »;
 * « 22h30 » → « 22 heures 30 »; « 30 min » → « 30 minutes ». « :00 » is dropped, so it is never a number.
 */
export function expandTimes(text: string): string {
  return text
    .replace(/(\d{1,2})\s*[hH:]\s*(\d{2})?(?![\p{L}\p{N}])/gu, (_, h: string, m?: string) => `${h} heures${m && m !== '00' ? ` ${m}` : ''}`)
    .replace(/(\d+)\s*(?:min|mn)(?![\p{L}\p{N}])/giu, '$1 minutes');
}

/** After a number, « heure / h » reads as « heures » and « minute / min / mn » as « minutes » (« dix heure » = « 10h »). */
function unifyTimeUnits(tokens: readonly string[]): string[] {
  return tokens.map((t, i) => {
    if (i === 0 || !isDigits(tokens[i - 1])) return t;
    if (t === 'heure' || t === 'h') return 'heures';
    return t === 'minute' || t === 'min' || t === 'mn' ? 'minutes' : t;
  });
}

/** Normalised tokens: times written out, words split at hyphens and elisions, number words as digits. */
export function tokenise(text: string): string[] {
  return unifyTimeUnits(convertNumberWords(rawWords(expandTimes(text)).flatMap(splitWord)));
}

// ─── Rule 6: the answer-key notation ─────────────────────────────────────────────────────────────

/** Writes out every form of one alternative: each bracket is either kept (without brackets) or dropped. */
function expandBrackets(alt: string, key: string): string[] {
  if (/\(\s*\)/.test(alt)) throw new Error(`Answer key "${key}": empty brackets`);
  const pieces = alt.split(/(\([^()]*\))/);
  if (pieces.some((p) => !p.startsWith('(') && /[()]/.test(p))) throw new Error(`Answer key "${key}": unbalanced or nested brackets`);
  const optional = pieces.filter((p) => p.startsWith('('));
  if (optional.length > CHECKER_LIMITS.maxBrackets) throw new Error(`Answer key "${key}": too many brackets`);
  let forms = [''];
  for (const p of pieces) {
    if (!p.startsWith('(')) forms = forms.map((f) => f + p);
    else forms = forms.flatMap((f) => [f + p.slice(1, -1), f]);
  }
  const clean = [...new Set(forms.map((f) => f.replace(/\s+/g, ' ').trim()))];
  if (clean.some((f) => !/[\p{L}\p{N}]/u.test(f))) throw new Error(`Answer key "${key}": an alternative is entirely optional`);
  return clean;
}

/**
 * Rule 6: words in brackets are optional, " / " separates alternatives, " + " joins required parts.
 * Throws on a key that does not parse (empty part, stray "/" or "+", unbalanced or nested brackets).
 */
export function parseAnswerKey(key: string): ParsedAnswerKey {
  if (!key.trim()) throw new Error('Answer key is empty');
  const parts = key.split(/\s\+\s/).map((part) => {
    const alternatives = part.split(/\s\/\s/).map((a) => a.trim());
    if (alternatives.some((a) => !a)) throw new Error(`Answer key "${key}": empty alternative`);
    if (alternatives.some((a) => /[/+]/.test(a))) throw new Error(`Answer key "${key}": "/" and "+" need a space on each side`);
    return { variants: [...new Set(alternatives.flatMap((a) => expandBrackets(a, key)))] };
  });
  return { raw: key, parts };
}

// ─── Rule 2: spelling tolerance ──────────────────────────────────────────────────────────────────

/** Optimal-string-alignment edit distance (a swap of two neighbours counts as one edit). */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Rule 2: edits a key word of this length tolerates (none ≤3 letters, 1 for 4–7, 2 for ≥8). */
export function editBudget(length: number): number {
  if (length <= CHECKER_LIMITS.noFuzzUpTo) return 0;
  return length <= CHECKER_LIMITS.oneEditUpTo ? 1 : 2;
}

/**
 * Rule 2 (open answers): within the edit budget of the key word, same first letter (« père » is not a
 * slip for « mère »), never for numbers. Compared without accents.
 */
export function fuzzyWordMatch(answer: string, key: string): boolean {
  if (isDigits(answer) || isDigits(key) || isNumberWord(answer)) return false;
  const a = accentFold(answer);
  const k = accentFold(key);
  const budget = editBudget(k.length);
  return budget > 0 && a.length > CHECKER_LIMITS.noFuzzUpTo && a[0] === k[0] && editDistance(a, k) <= budget;
}

/**
 * Gap-fill letter comparison: the same letter, or the key letter written without its accent (an
 * omission) costs 0; a different accent on the same base letter (« è » for « é », an accent the key
 * does not have) is never a slip; any other letter costs 1.
 */
function gapLetterCost(a: string, k: string): number {
  if (a === k || a === accentFold(k)) return 0;
  return accentFold(a) === accentFold(k) ? Infinity : 1;
}

/** Edit distance with `gapLetterCost` substitutions (insertions and deletions cost 1). */
function gapEditDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + gapLetterCost(a[i - 1], b[j - 1]));
    }
  }
  return d[a.length][b.length];
}

/**
 * Rule 2 (gap-fill): the answer must fit the gap grammatically. The last two letters (agreement, verb
 * endings) must match letter for letter; an accent there may only be left out (« preferee » for
 * « préférée »), never changed (« préfère » for « préféré » is wrong). The stem tolerates a letter
 * slip within the edit budget, with the same accent rule. Words of ≤3 letters never reach here: they
 * stay fully exact, accents included (a/à, ou/où, la/là).
 */
export function gapFillWordMatch(answer: string, key: string): boolean {
  if (isDigits(answer) || isDigits(key) || isNumberWord(answer)) return false;
  if (key.length <= CHECKER_LIMITS.noFuzzUpTo || answer.length <= CHECKER_LIMITS.noFuzzUpTo) return false;
  const [aEnd, kEnd] = [answer.slice(-2), key.slice(-2)];
  if (gapLetterCost(aEnd[0], kEnd[0]) !== 0 || gapLetterCost(aEnd[1], kEnd[1]) !== 0) return false;
  const a = answer.slice(0, -2);
  const k = key.slice(0, -2);
  return gapLetterCost(a[0], k[0]) === 0 && gapEditDistance(a, k) <= editBudget(key.length);
}

// ─── Rule 3: phonetic spelling, French only ──────────────────────────────────────────────────────

/**
 * Rule 3: a rough French sound key, applied to both sides (never in gap-fill). Accents off (é/è/ê
 * kept as an open « e »), eau/au → o, ai/ei and final -er/-ez/-et → é, ph → f, qu/c(a,o,u)/k → k,
 * ç/c(e,i) → s, g(e,i) → j, gn → n, ill → y, nasal vowels merged, silent h, double letters single,
 * silent final -s/-x/-z then a mute -e or a silent -t/-d/-p.
 */
export function phoneticFold(word: string): string {
  let w = word.toLowerCase().replace(/ç/g, 's').replace(/[éèêë]/g, 'E');
  w = accentFold(w).replace(/[^a-zE]/g, '');
  w = w.replace(/ph/g, 'f').replace(/th/g, 't').replace(/eau/g, 'o').replace(/au/g, 'o');
  w = w
    .replace(/(ain|ein|aim|in|im|un|um|yn|ym)(?![aeiouyEnm])/g, 'I')
    .replace(/(an|am|en|em)(?![aeiouyEnm])/g, 'A')
    .replace(/(on|om)(?![aeiouyEnm])/g, 'O');
  w = w.replace(/ai|ei/g, 'E').replace(/(er|ez|et)$/, 'E');
  w = w.replace(/qu/g, 'k').replace(/ck/g, 'k').replace(/c(?=[eiyE])/g, 's').replace(/c/g, 'k');
  w = w.replace(/gu(?=[eiyE])/g, 'G').replace(/g(?=[eiyE])/g, 'j').replace(/G/g, 'g');
  w = w.replace(/gn/g, 'n').replace(/([aeiouE])ill/g, '$1y').replace(/ill/g, 'iy').replace(/([aeiouE])il$/, '$1y');
  w = w.replace(/(?<![cs])h/g, '').replace(/y/g, 'i');
  w = w.replace(/([aeiouEAIO])s(?=[aeiouEAIO])/g, '$1z').replace(/(.)\1+/g, '$1');
  w = w.replace(/[sxz]$/, '');
  w = w.length > 2 && w.endsWith('e') ? w.slice(0, -1) : w.replace(/[tdp]$/, '');
  return w.replace(/E/g, 'e').replace(/A/g, 'an').replace(/I/g, 'in').replace(/O/g, 'on');
}

/** Rule 3: same sound key, both words long enough to carry meaning by sound, neither a number. */
export function phoneticWordMatch(answer: string, key: string): boolean {
  if (isDigits(answer) || isDigits(key) || isNumberWord(answer)) return false;
  const min = CHECKER_LIMITS.phoneticMinLetters;
  return answer.length >= min && key.length >= min && phoneticFold(answer) === phoneticFold(key);
}

/** English function words; French homographs (a, an, on, or, but, me, as) are left out. */
const ENGLISH_STOPWORDS = new Set([
  'the', 'and', 'of', 'to', 'is', 'are', 'was', 'were', 'with', 'because', 'they', 'he', 'she', 'it', 'its', "it's",
  'in', 'for', 'that', 'this', 'these', 'those', 'have', 'has', 'had', 'not', 'by', 'from', 'at', 'be', 'been',
  'will', 'would', 'can', 'could', 'his', 'her', 'him', 'their', 'them', 'we', 'you', 'your', 'my', 'i', "i'm",
  'what', 'when', 'where', 'which', 'who', 'why', 'how', 'there', 'do', 'does', 'did', "don't", "doesn't", 'so',
  'very', 'some', 'go', 'goes', 'went', 'takes', 'take', 'about', 'into', 'than', 'then', 'all', 'no', 'yes',
  'likes', 'like', 'wants', 'want', 'because', 'should', 'our', 'any', 'only',
]);

/** Rule 3 ("only words spelled in French count"): half or more of the words are English function words. */
export function isMostlyEnglish(text: string): boolean {
  const words = rawWords(text);
  const english = words.filter((w) => ENGLISH_STOPWORDS.has(w)).length;
  return english > 0 && english / words.length >= CHECKER_LIMITS.englishShare;
}

// ─── Word equality per item kind ─────────────────────────────────────────────────────────────────

type Quality = 'exact' | 'spelling';

const NO_WORDS: ReadonlySet<string> = new Set();

/**
 * Rule 2 guard against real-word slips: the words of the text (audio lines, questions, options,
 * statements), normalised and accents off. A learner word found here is a different word they heard
 * or read (« cousin » for « cousine »), so it never counts as a fuzzy or phonetic slip of a key word.
 */
export function buildLexicon(text: ListeningText): Set<string> {
  const sources = [
    ...text.lines.map((l) => l.text),
    ...text.items.flatMap((it): readonly string[] => {
      switch (it.kind) {
        case 'short-answer': return [it.prompt];
        case 'gap-fill': return [it.sentence];
        case 'who-says-what': return [it.statement];
        case 'multiple-choice-abc': return [it.stem, ...it.options];
        case 'choose-n-true': return it.statements;
      }
    }),
  ];
  return new Set(sources.flatMap(tokenise).map(accentFold));
}

/** Whether a learner word is a word of the lexicon (checked as given and without accents). */
const isLexiconWord = (word: string, lexicon: ReadonlySet<string>): boolean =>
  lexicon.size > 0 && (lexicon.has(word) || lexicon.has(accentFold(word)));
type WordEq = (answer: string, key: string) => Quality | null;

const sameNumber = (a: string, k: string): boolean | null => {
  if (isDigits(a) && isDigits(k)) return Number(a) === Number(k);
  if (isDigits(a) || isDigits(k)) return (a === '1' && (k === 'un' || k === 'une')) || (k === '1' && (a === 'un' || a === 'une'));
  return null;
};

/** What a fuzzy or phonetic match may never land on, for one key part. */
interface EqGuards {
  /** Reject words and words of the entry's other parts (accents off). */
  conflicts: ReadonlySet<string>;
  /** `buildLexicon(text)`: words the learner heard or read. */
  lexicon: ReadonlySet<string>;
  /** Key words written with a capital in the key (accents off): names get no fuzzy or phonetic match. */
  proper: ReadonlySet<string>;
}

const NO_GUARDS: EqGuards = { conflicts: new Set(), lexicon: new Set(), proper: new Set() };

/** Inflectional endings (accents off) a lexicon word may differ from the key word by: plurals and verb forms. */
const INFLECTIONS = new Set(['', 's', 'x', 'e', 'es', 'r', 'er', 'ez', 'ee', 'ees', 'ent', 'ait', 'ais', 'aient']);

/**
 * Rule 2 guard exemption: `a` is the key word `k` with another inflectional ending (« organise » /
 * « organiser », « heure » / « heures », « danse » / « dansait »), both accents off, on a stem of ≥3
 * letters. Gender is meaning, so after a consonant-final stem an ending that only adds « e » is not an
 * inflection (« cousin » / « cousine », « petits » / « petites », « mer » / « mère » stay apart); other
 * words never qualify (« mars » / « mari »).
 */
export function isInflectionOf(a: string, k: string): boolean {
  let p = 0;
  while (p < a.length && p < k.length && a[p] === k[p]) p++;
  for (let q = p; q >= 3; q--) {
    const [sa, sk] = [a.slice(q), k.slice(q)];
    if (!INFLECTIONS.has(sa) || !INFLECTIONS.has(sk) || sa === sk) continue;
    const gender = /[^aeiouy]$/.test(a.slice(0, q)) && (sa === `e${sk}` || sk === `e${sa}`);
    if (!gender) return true;
  }
  return false;
}

/** Rule 2 guard: a word of the text that is not merely the key word inflected is a different word. */
const isOtherTextWord = (a: string, k: string, lexicon: ReadonlySet<string>): boolean =>
  isLexiconWord(a, lexicon) && !isInflectionOf(accentFold(a), accentFold(k));

/**
 * Open answers (short-answer): exact, then accents off, then (rule 2) fuzzy, then (rule 3) phonetic.
 * A fuzzy or phonetic match is refused for a capitalised key word (a name), or when it lands on a word
 * of `conflicts` or on another word of the text.
 */
function openWordEq({ conflicts, lexicon, proper }: EqGuards = NO_GUARDS): WordEq {
  return (a, k) => {
    if (a === k) return 'exact';
    const num = sameNumber(a, k);
    if (num !== null) return num ? 'exact' : null;
    const [fa, fk] = [accentFold(a), accentFold(k)];
    if (fa === fk) return 'spelling';
    if (proper.has(fk) || conflicts.has(fa) || isOtherTextWord(a, k, lexicon)) return null;
    return fuzzyWordMatch(a, k) || phoneticWordMatch(a, k) ? 'spelling' : null;
  };
}

/** Gap-fill, 4+ letters: the key word with some accents left out (never changed or added). */
export function omitsAccentsOnly(a: string, k: string): boolean {
  return a.length >= 4 && a.length === k.length && [...a].every((c, i) => c === k[i] || c === accentFold(k[i]));
}

/** Gap-fill: exact, accents left out, or a stem-only slip (rule 2); no phonetic fold (rule 3 stops at gap-fill). */
function gapWordEq({ conflicts, lexicon, proper }: EqGuards = NO_GUARDS): WordEq {
  return (a, k) => {
    if (a === k) return 'exact';
    const num = sameNumber(a, k);
    if (num !== null) return num ? 'exact' : null;
    if (omitsAccentsOnly(a, k)) return 'spelling';
    if (proper.has(accentFold(k)) || conflicts.has(accentFold(a)) || isLexiconWord(a, lexicon)) return null;
    return gapFillWordMatch(a, k) ? 'spelling' : null;
  };
}

/**
 * Determiners and « à » that a short answer may add, leave out or swap (« un auto » / « une voiture »,
 * « du » / « de la »). « un / une » still count as the number 1 when the key has them (`addsNumber`).
 */
const DROPPABLE = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'du', 'des', 'de', 'à', 'au', 'aux']);

/** Open answers ignore determiners on both sides (« l'école » = « école »); gap-fill keeps them (grammar). */
function dropArticles(tokens: readonly string[]): string[] {
  const kept = tokens.filter((t) => !DROPPABLE.has(t));
  return kept.length ? kept : [...tokens];
}

// ─── Rules 1 and 4: finding the key inside a longer answer ───────────────────────────────────────

/** Where a key phrase was found: the answer tokens it used. */
interface PhraseMatch {
  indexes: number[];
  quality: Quality;
}

/** Open answers: at most this many extra words between two key words (« elle aime beaucoup le sport »). */
const OPEN_MAX_GAP = 2;

/** The phrase's words in order from `start`, each within `maxGap` words of the previous one (greedy). */
function phraseFrom(answer: readonly string[], phrase: readonly string[], eq: WordEq, start: number, maxGap: number): PhraseMatch | null {
  const indexes: number[] = [];
  let quality: Quality = 'exact';
  let at = start;
  for (let i = 0; i < phrase.length; i++) {
    const limit = i === 0 ? at : Math.min(answer.length - 1, at + maxGap);
    let found = -1;
    for (let j = at; j <= limit && found < 0; j++) {
      const q = eq(answer[j], phrase[i]);
      if (q !== null) {
        found = j;
        if (q === 'spelling') quality = 'spelling';
      }
    }
    if (found < 0) return null;
    indexes.push(found);
    at = found + 1;
  }
  return { indexes, quality };
}

/**
 * Rule 4: the expected words may sit inside a longer answer. Finds the phrase's words in order (in
 * open answers up to two extra words may separate them; gap-fill needs them side by side),
 * preferring an exact match to a spelling-tolerant one.
 */
export function findPhrase(answer: readonly string[], phrase: readonly string[], eq: WordEq, maxGap = 0): PhraseMatch | null {
  let best: PhraseMatch | null = null;
  for (let s = 0; s < answer.length; s++) {
    const m = phraseFrom(answer, phrase, eq, s, maxGap);
    if (m && (!best || (best.quality === 'spelling' && m.quality === 'exact'))) best = m;
    if (best?.quality === 'exact') return best;
  }
  return best;
}

type Mode = 'open' | 'gap';

interface PreparedEntry {
  /** Per part, each written-out form as tokens. */
  parts: string[][][];
  /** Every word of the entry, accents off. */
  words: Set<string>;
  hasNegation: boolean;
  /** Words capitalised in the key (names), lowercase, accents off. */
  proper: Set<string>;
}

/** Rule 2 guard: the key's capitalised words (« Islande », « d’Hélène » → hélène), as tokens without accents. */
function properNouns(variants: readonly string[]): Set<string> {
  const words = variants.flatMap((v) => v.split(/[\s'’-]+/)).filter((w) => /^\p{Lu}/u.test(w));
  return new Set(words.flatMap(tokenise).map(accentFold));
}

function prepareEntry(key: string, mode: Mode): PreparedEntry {
  const parsed = parseAnswerKey(key);
  const parts = parsed.parts.map((p) => p.variants.map((v) => (mode === 'open' ? dropArticles(tokenise(v)) : tokenise(v))));
  const all = parsed.parts.flatMap((p) => p.variants.flatMap(tokenise));
  const proper = properNouns(parsed.parts.flatMap((p) => p.variants));
  return { parts, words: new Set(all.map(accentFold)), hasNegation: hasNegation(all), proper };
}

interface EntryMatch {
  windows: PhraseMatch[];
  missing: number;
}

/**
 * Rule 1: every " + " part must be found (one of its forms); a word that belongs to another part or
 * to a reject phrase is never reached by a fuzzy or phonetic match.
 */
export function matchAnswerKey(
  answer: readonly string[],
  entry: PreparedEntry,
  mode: Mode,
  rejectWords: ReadonlySet<string>,
  lexicon: ReadonlySet<string> = NO_WORDS,
): EntryMatch {
  const windows: PhraseMatch[] = [];
  let missing = 0;
  entry.parts.forEach((variants, p) => {
    const others = entry.parts.flatMap((v, q) => (q === p ? [] : v.flat())).map(accentFold);
    const own = new Set(variants.flat().map(accentFold));
    const conflicts = new Set([...rejectWords, ...others].filter((w) => !own.has(w)));
    const guards: EqGuards = { conflicts, lexicon, proper: entry.proper };
    const eq = mode === 'open' ? openWordEq(guards) : gapWordEq(guards);
    let best: PhraseMatch | null = null;
    for (const v of variants) {
      const w = findPhrase(answer, v, eq, mode === 'open' ? OPEN_MAX_GAP : 0);
      if (w && (!best || (best.quality === 'spelling' && w.quality === 'exact'))) best = w;
    }
    if (best) windows.push(best);
    else missing++;
  });
  return { windows, missing };
}

// ─── Rule 1: what shifts the focus ───────────────────────────────────────────────────────────────

/** « sans » is not here: « il a plu sans arrêt » negates nothing the key states. */
const NEGATORS = new Set(['pas', 'jamais', 'aucun', 'aucune', 'rien', 'non', 'ni', 'guere', 'nullement']);
const NE_PARTNERS = new Set(['plus', 'personne', 'point', 'nul', 'nulle']);

/** A negation: « pas / jamais / aucun / rien / non / ni », or « ne (n') … plus / personne / point ». */
export function hasNegation(tokens: readonly string[]): boolean {
  const folded = tokens.map(accentFold);
  if (folded.some((t) => NEGATORS.has(t))) return true;
  const ne = folded.indexOf('ne');
  return ne >= 0 && folded.slice(ne + 1).some((t) => NE_PARTNERS.has(t));
}

const SUBJECTS = new Set(['je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'ca', 'ce']);
const CLITICS = new Set(['me', 'te', 'se', 'le', 'la', 'les', 'l', 'lui', 'leur', 'en', 'y', 'nous', 'vous']);
/** What may follow a negating « plus / personne »: a determiner, a preposition-article, a pronoun, or nothing. */
const AFTER_NEGATION = new Set([
  'le', 'la', 'les', 'l', 'un', 'une', 'des', 'du', 'au', 'aux', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes',
  'son', 'sa', 'ses', 'notre', 'nos', 'votre', 'vos', 'leur', 'leurs', 'ce', 'cet', 'cette', 'ces', 'ici', 'la-bas',
]);

/**
 * Spoken negation without « ne »: subject pronoun (+ clitics) + verb + « plus / personne », then the
 * end of the answer or a determiner (« elle va plus au club », « il veut plus le voir », « on voit
 * personne »). An infinitive after it is not read (« c'est plus cher » would look like one), so
 * « il veut plus sortir » is missed. Never « plus de », « plus tard », « de plus en plus », « le plus », « plus
 * grand », which this pattern does not reach. Ambiguous with « more » when the verb ends the answer
 * (« il mange plus »); it is only consulted when the key itself has no « plus / personne ».
 */
export function hasSpokenNegation(tokens: readonly string[]): boolean {
  const t = tokens.map(accentFold);
  return t.some((w, i) => {
    if ((w !== 'plus' && w !== 'personne') || i < 2) return false;
    let s = i - 2;
    while (s >= 0 && CLITICS.has(t[s]) && !SUBJECTS.has(t[s])) s--;
    if (s < 0 || !SUBJECTS.has(t[s]) || SUBJECTS.has(t[i - 1]) || CLITICS.has(t[i - 1])) return false;
    const next = t[i + 1];
    return next === undefined || AFTER_NEGATION.has(next);
  });
}

/**
 * Rule 1: the answer negates what the key (and the question itself) states positively → shifts the
 * meaning. Spoken negation (`hasSpokenNegation`) counts only when the key has no « plus / personne ».
 */
export function addsNegation(answer: readonly string[], keyHasNegation: boolean, prompt: string, keyWords: ReadonlySet<string> = new Set()): boolean {
  if (keyHasNegation) return false;
  const q = tokenise(prompt);
  if (hasNegation(q) || hasSpokenNegation(q)) return false;
  const spoken = !keyWords.has('plus') && !keyWords.has('personne') && hasSpokenNegation(answer);
  return hasNegation(answer) || spoken;
}

/** Rule 1: when the key gives a number, any other number in the answer shifts the meaning. */
export function addsNumber(answer: readonly string[], keyNumbers: ReadonlySet<string>): boolean {
  if (keyNumbers.size === 0) return false;
  return answer.filter(isDigits).some((d) => !keyNumbers.has(String(Number(d))));
}

/**
 * Rule 1: a reject phrase (a distractor, a wrong detail) appears in the answer outside the words that
 * matched the key. Spelling-tolerant, so a near-miss of a reject word still counts as that word — but a
 * word written exactly as a key word is only a reject hit when it is the reject word itself.
 */
export function findRejectedPhrase(
  answer: readonly string[],
  rejects: readonly string[][],
  keyWords: ReadonlySet<string>,
  matched: readonly PhraseMatch[],
): boolean {
  const eq: WordEq = (a, r) => {
    const fa = accentFold(a);
    if (fa === accentFold(r)) return 'exact';
    if (keyWords.has(fa)) return null;
    return openWordEq()(a, r);
  };
  const used = new Set(matched.flatMap((m) => m.indexes));
  return rejects.some((r) => {
    for (let s = 0; s + r.length <= answer.length; s++) {
      if (r.every((word, i) => eq(answer[s + i], word) !== null) && r.some((_, i) => !used.has(s + i))) return true;
    }
    return false;
  });
}

/** Rules 1 and 4: longer answers are fine up to the key's longest form + `extraWordsAllowed` words. */
export function exceedsLengthCap(answerWords: number, keys: readonly string[]): boolean {
  return answerWords > keyLength(keys) + CHECKER_LIMITS.extraWordsAllowed;
}

/** Words in the longest written-out form of any entry (all its parts' longest forms together). */
function keyLength(keys: readonly string[]): number {
  return Math.max(
    ...keys.map((k) => parseAnswerKey(k).parts.reduce((sum, p) => sum + Math.max(...p.variants.map((v) => rawWords(v).length)), 0)),
  );
}

// ─── Free-text items ─────────────────────────────────────────────────────────────────────────────

type FreeTextItem = Extract<ListeningItem, { kind: 'short-answer' | 'gap-fill' }>;

const result = (item: ListeningItem, marks: number, reason: CheckReason, model: string): ItemCheck => ({
  itemId: item.id,
  marks,
  max: item.marks,
  verdict: marks === item.marks ? 'right' : marks === 0 ? 'wrong' : 'partly',
  reason,
  model,
});

/** Whether the matches use every token (gap-fill: nothing but the answer in the gap). */
const covers = (matches: readonly PhraseMatch[], length: number): boolean => {
  const used = new Set(matches.flatMap((m) => m.indexes));
  return used.size === length;
};

/** The verdict of the key's entries on one prepared answer: first a clean full match, else the best failure. */
function judgeEntries(item: FreeTextItem, mode: Mode, full: string[], lexicon: ReadonlySet<string>): CheckReason {
  const answer = mode === 'open' ? dropArticles(full) : full;
  const rejectWords = new Set((item.reject ?? []).flatMap(tokenise).map(accentFold));
  const rejects = (item.reject ?? []).map((r) => (mode === 'open' ? dropArticles(tokenise(r)) : tokenise(r)));
  const prompt = item.kind === 'short-answer' ? item.prompt : item.sentence;
  const keyTokens = item.accept.flatMap((k) => parseAnswerKey(k).parts.flatMap((p) => p.variants.flatMap(tokenise)));
  const keyNumbers = new Set(keyTokens.map((t) => (t === 'un' || t === 'une' ? '1' : t)).filter(isDigits).map((d) => String(Number(d))));
  let failure: CheckReason = 'no_match';
  for (const key of item.accept) {
    const entry = prepareEntry(key, mode);
    const m = matchAnswerKey(answer, entry, mode, rejectWords, lexicon);
    if (m.missing > 0) {
      if (m.windows.length > 0 && failure === 'no_match') failure = 'incomplete';
      continue;
    }
    if (mode === 'gap' && !covers(m.windows, answer.length)) continue;
    if (
      findRejectedPhrase(answer, rejects, entry.words, m.windows) ||
      addsNegation(full, entry.hasNegation, prompt, entry.words) ||
      addsNumber(full, keyNumbers)
    ) {
      failure = 'shifts_meaning';
      continue;
    }
    return m.windows.every((w) => w.quality === 'exact') ? 'accepted' : 'spelling_accepted';
  }
  return failure;
}

/** Short-answer and gap-fill: blank → length → French → key match → what shifts the meaning. */
function checkFreeText(item: FreeTextItem, response: string | null, lexicon: ReadonlySet<string>): ItemCheck {
  const words = rawWords(response ?? '');
  if (words.length === 0) return result(item, 0, 'blank', item.appModel);
  const gap = item.kind === 'gap-fill';
  if (gap ? words.length > CHECKER_LIMITS.gapFillMaxWords : exceedsLengthCap(words.length, item.accept)) {
    return result(item, 0, 'too_long', item.appModel);
  }
  if (isMostlyEnglish(response ?? '')) return result(item, 0, 'not_french', item.appModel);
  const full = tokenise(response ?? '');
  const reason = judgeEntries(item, gap ? 'gap' : 'open', full, lexicon);
  if (reason === 'accepted' || reason === 'spelling_accepted') return result(item, item.marks, reason, item.appModel);
  const loose = gap && reason === 'no_match' ? judgeEntries(item, 'open', full, lexicon) : null;
  if (loose === 'accepted' || loose === 'spelling_accepted') {
    return result(item, 0, 'grammar_gap', item.appModel);
  }
  return result(item, 0, reason, item.appModel);
}

// ─── Rule 5: option items ────────────────────────────────────────────────────────────────────────

const LETTERS = 'ABCDEFGHIJ';

/** Rule 5: who-says-what — one box per statement, exact speaker id or `both`. */
export function checkWhoSaysWhat(item: WhoSaysWhatItem, response: ListeningResponse, speakers: readonly ListeningSpeaker[] = []): ItemCheck {
  const model = item.answer === 'both' ? 'les deux' : (speakers.find((s) => s.id === item.answer)?.label ?? item.answer);
  if (response === null || response === '') return result(item, 0, 'blank', model);
  if (typeof response !== 'string') throw new TypeError(`${item.id}: who-says-what takes a speaker id or "both"`);
  return response === item.answer ? result(item, item.marks, 'accepted', model) : result(item, 0, 'no_match', model);
}

/** Rule 5: multiple choice A–C — one value, exact. */
export function checkMultipleChoice(item: MultipleChoiceItem, response: ListeningResponse): ItemCheck {
  const model = `${LETTERS[item.answer]} — ${item.options[item.answer]}`;
  if (response === null) return result(item, 0, 'blank', model);
  if (typeof response !== 'number') throw new TypeError(`${item.id}: multiple choice takes 0, 1 or 2`);
  return response === item.answer ? result(item, item.marks, 'accepted', model) : result(item, 0, 'no_match', model);
}

/** Rule 5: choose-n-true — one mark per true statement picked; only the first `marks` distinct picks count. */
export function checkChooseTrue(item: ChooseTrueItem, response: ListeningResponse): ItemCheck {
  const model = [...item.answer].sort((a, b) => a - b).map((i) => LETTERS[i]).join(', ');
  if (response === null || (Array.isArray(response) && response.length === 0)) return result(item, 0, 'blank', model);
  if (!Array.isArray(response)) throw new TypeError(`${item.id}: choose-n-true takes an array of statement indexes`);
  const picks = [...new Set(response as readonly number[])].slice(0, item.marks);
  const marks = picks.filter((p) => item.answer.includes(p)).length;
  return result(item, marks, marks === item.marks ? 'accepted' : marks === 0 ? 'no_match' : 'incomplete', model);
}

// ─── Public entry points ─────────────────────────────────────────────────────────────────────────

/**
 * Marks one item. `speakers` (the text's) lets a who-says-what model name the speaker; `lexicon`
 * (`buildLexicon(text)`, built by `checkText`) refuses real-word slips in free-text answers.
 */
export function checkItem(
  item: ListeningItem,
  response: ListeningResponse,
  speakers: readonly ListeningSpeaker[] = [],
  lexicon: ReadonlySet<string> = NO_WORDS,
): ItemCheck {
  switch (item.kind) {
    case 'short-answer':
    case 'gap-fill':
      if (response !== null && typeof response !== 'string') throw new TypeError(`${item.id}: ${item.kind} takes a string`);
      return checkFreeText(item, response, lexicon);
    case 'who-says-what':
      return checkWhoSaysWhat(item, response, speakers);
    case 'multiple-choice-abc':
      return checkMultipleChoice(item, response);
    case 'choose-n-true':
      return checkChooseTrue(item, response);
  }
}

/** Marks every item of a text; a missing response is blank. */
export function checkText(text: ListeningText, responses: Readonly<Record<string, ListeningResponse | undefined>>): TextCheck {
  const lexicon = buildLexicon(text);
  const items = text.items.map((it) => checkItem(it, responses[it.id] ?? null, text.speakers, lexicon));
  return { textId: text.id, items, marks: sum(items, 'marks'), max: sum(items, 'max') };
}

/** Marks a whole set: per-text results and the total on this app's answer key (never an IB mark or grade). */
export function checkSet(set: ListeningSet, responses: Readonly<Record<string, ListeningResponse | undefined>>): SetCheck {
  const texts = set.texts.map((t) => checkText(t, responses));
  return { setId: set.id, texts, marks: sum(texts, 'marks'), max: sum(texts, 'max') };
}

const sum = <T extends { marks: number; max: number }>(rows: readonly T[], k: 'marks' | 'max'): number =>
  rows.reduce((s, r) => s + r[k], 0);

// ─── Rule coverage ───────────────────────────────────────────────────────────────────────────────

type RuleIndex = Extract<keyof (typeof LISTENING_MARKING_RULES)['rules'], `${number}`>;

/** Which functions implement each of `LISTENING_MARKING_RULES.rules` (0-based index). */
export const RULE_IMPLEMENTATIONS: Readonly<Record<RuleIndex, readonly ((...args: never[]) => unknown)[]>> = {
  /** Incomplete → 0; extra info that shifts the focus → 0; same-meaning wording accepted. */
  0: [matchAnswerKey, findRejectedPhrase, addsNegation, hasSpokenNegation, addsNumber, convertNumberWords, expandTimes, exceedsLengthCap],
  /** Spelling/grammar slips accepted unless meaning changes; gap-fill must fit grammatically. */
  1: [fuzzyWordMatch, editBudget, gapFillWordMatch, omitsAccentsOnly, buildLexicon, isInflectionOf],
  /** Phonetic spelling accepted; only French words count. */
  2: [phoneticFold, phoneticWordMatch, isMostlyEnglish],
  /** Longer answers accepted when the meaning is kept and relevant. */
  3: [findPhrase, exceedsLengthCap],
  /** Option items: one answer per box. */
  4: [checkWhoSaysWhat, checkMultipleChoice, checkChooseTrue],
  /** Brackets optional, " / " alternatives (and " + " parts). */
  5: [parseAnswerKey],
};
