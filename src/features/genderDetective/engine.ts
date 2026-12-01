import { NOUNS, TWINS, ruleOf } from '../../data/genderDetective';
import type { Gender, GenderLevel, Noun, Rule, Twin } from '../../data/genderDetective';
import { RULES_BY_ID, breaksRule } from '../../domain/gender/rules';
import { shuffle, type Rng } from '../../domain/frenchNumbers/rng';
import { starsFromAccuracy, starsFromCount, streakBonus } from '../gameKit/scoring';

export { seededRandom, type Rng } from '../../domain/frenchNumbers/rng';

/**
 * Gender Detective's game rules, with no clock, no randomness of its own and no
 * storage: the caller passes the random source, the learner's slips and the
 * time that passed, so a round is repeatable in a test.
 *
 * Three ways to play over one bank of nouns:
 *  - call:    is it masculine or feminine?
 *  - breaker: four words share an ending, one breaks the rule — which?
 *  - twins:   the same spelling, two meanings, one for each gender.
 * and two paces: a steady round of ten, or sixty seconds with three strikes.
 */

export type Mode = 'call' | 'breaker' | 'twins';
export type Pace = 'steady' | 'blitz';
export type Focus = 'any' | 'exceptions' | 'slips' | 'rule';

export interface Setup {
  mode: Mode;
  level: GenderLevel;
  pace: Pace;
  focus: Focus;
  /** The rule a "rule" drill is about. */
  ruleId: string | null;
}

export const MODES: readonly Mode[] = ['call', 'breaker', 'twins'];
export const PACES: readonly Pace[] = ['steady', 'blitz'];
export const FOCUSES: readonly Focus[] = ['any', 'exceptions', 'slips', 'rule'];

export const STEADY_SIZE = 10;
export const BLITZ_MS = 60_000;
export const MAX_STRIKES = 3;
/** A round built from my slips or one rule needs at least this many different questions. */
export const MIN_FOCUSED = 4;
export const MIN_ANY = 6;

const POINTS_RIGHT = 10;
const POINTS_HINTED = 5;
const POINTS_EXCEPTION = 5;
/** Design choices, not published thresholds (UNVALIDATED): a blitz is judged by how many it gets right. */
export const BLITZ_STAR_COUNTS = [8, 14, 20] as const;

const LEVEL_RANK: Record<GenderLevel, number> = { A1: 1, A2: 2, B1: 3 };
const within = (level: GenderLevel, max: GenderLevel) => LEVEL_RANK[level] <= LEVEL_RANK[max];

// ── questions ────────────────────────────────────────────────────────────────

export type Question =
  | { kind: 'call'; id: string; noun: Noun }
  | { kind: 'breaker'; id: string; rule: Rule; /** Shuffled: three that follow the rule and the one that breaks it. */ options: Noun[]; odd: string }
  | { kind: 'twin'; id: string; twin: Twin; gender: Gender };

/** What a learner picks: 'm' or 'f', or a noun id in a rule-breaker. */
export type Choice = string;

export const twinSlipId = (twin: Twin, gender: Gender): string => `twin:${twin.id}:${gender}`;

/** Everything a question is built from besides the random source. */
export interface Context {
  /** Slip ids: noun ids, and `twin:<id>:<g>` for twin words. */
  slips: ReadonlySet<string>;
  /** Ids shown in recent rounds: they come up less. */
  recent: ReadonlySet<string>;
}

const followersByRule: ReadonlyMap<string, Noun[]> = (() => {
  const map = new Map<string, Noun[]>();
  for (const n of NOUNS) {
    const rule = ruleOf(n);
    if (!rule || rule.gender === null || breaksRule(n)) continue;
    map.set(rule.id, [...(map.get(rule.id) ?? []), n]);
  }
  for (const list of map.values()) list.sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level]);
  return map;
})();

const followersOf = (rule: Rule, max: GenderLevel | null): Noun[] => (followersByRule.get(rule.id) ?? []).filter(n => max === null || within(n.level, max));

function levelWeight(level: GenderLevel, setup: Setup): number {
  if (setup.focus === 'slips' || setup.focus === 'rule') return 1;
  // Each step up the ladder is asked about more: the top level is what the round is for.
  return LEVEL_RANK[level];
}

/** The ceiling that applies: a rule drill and my slips look across every level. */
const ceiling = (setup: Setup): GenderLevel | null => (setup.focus === 'slips' || setup.focus === 'rule' ? null : setup.level);
const allowed = (level: GenderLevel, setup: Setup): boolean => {
  const max = ceiling(setup);
  return max === null || within(level, max);
};

function callPool(setup: Setup, ctx: Context): Noun[] {
  return NOUNS.filter(n => {
    if (!allowed(n.level, setup)) return false;
    if (setup.focus === 'exceptions') return breaksRule(n);
    if (setup.focus === 'slips') return ctx.slips.has(n.id);
    if (setup.focus === 'rule') return ruleOf(n)?.id === setup.ruleId;
    return true;
  });
}

/** Nouns that can be the odd one out: they break a rule that has at least three followers to stand beside. */
function breakerPool(setup: Setup, ctx: Context): Noun[] {
  return NOUNS.filter(n => {
    if (!breaksRule(n) || !allowed(n.level, setup)) return false;
    const rule = ruleOf(n);
    if (!rule || followersOf(rule, ceiling(setup)).length < 3) return false;
    if (setup.focus === 'slips') return ctx.slips.has(n.id);
    if (setup.focus === 'rule') return rule.id === setup.ruleId;
    return true;
  });
}

interface TwinEntry { twin: Twin; gender: Gender; id: string }

function twinPool(setup: Setup, ctx: Context): TwinEntry[] {
  const out: TwinEntry[] = [];
  for (const twin of TWINS) {
    if (!allowed(twin.level, setup)) continue;
    for (const gender of ['m', 'f'] as const) {
      const id = twinSlipId(twin, gender);
      if (setup.focus === 'slips' && !ctx.slips.has(id)) continue;
      out.push({ twin, gender, id });
    }
  }
  return out;
}

/** How many different questions this setup can ask. */
export function poolSize(setup: Setup, ctx: Context): number {
  if (setup.mode === 'call') return callPool(setup, ctx).length;
  if (setup.mode === 'breaker') return breakerPool(setup, ctx).length;
  return twinPool(setup, ctx).length;
}

export function minimumFor(setup: Setup): number {
  return setup.focus === 'slips' || setup.focus === 'rule' || setup.focus === 'exceptions' ? MIN_FOCUSED : MIN_ANY;
}

export function canPlay(setup: Setup, ctx: Context): boolean {
  return poolSize(setup, ctx) >= minimumFor(setup);
}

/** Puts a setup that no longer makes sense (an empty list of slips, a mode that has no exceptions) back on "anything". */
export function settleSetup(setup: Setup, ctx: Context): Setup {
  let next = { ...setup };
  if (next.mode === 'twins' && (next.focus === 'exceptions' || next.focus === 'rule')) next = { ...next, focus: 'any' };
  if (next.mode === 'breaker' && next.focus === 'exceptions') next = { ...next, focus: 'any' };
  if (next.focus === 'rule' && (!next.ruleId || !RULES_BY_ID.has(next.ruleId))) next = { ...next, focus: 'any' };
  if (next.focus !== 'rule' && next.ruleId) next = { ...next, ruleId: null };
  if (next.focus !== 'any' && !canPlay(next, ctx)) next = { ...next, focus: 'any', ruleId: null };
  return next;
}

/** Picks one entry, favouring the top level, new words, and rules not yet asked this round. */
function drawIndex<T>(rng: Rng, items: readonly T[], weight: (item: T) => number): number {
  const weights = items.map(weight);
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return Math.floor(rng() * items.length);
  let roll = rng() * total;
  for (let i = 0; i < items.length; i++) {
    roll -= weights[i];
    if (roll < 0) return i;
  }
  return items.length - 1;
}

const RECENT_FACTOR = 0.15;
const REPEAT_RULE_FACTOR = 0.3;

function ruleCounts(asked: readonly Question[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const q of asked) {
    const id = q.kind === 'call' ? ruleOf(q.noun)?.id : q.kind === 'breaker' ? q.rule.id : undefined;
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

/** The next question, or null when this setup has nothing to ask. */
export function drawQuestion(setup: Setup, ctx: Context, asked: readonly Question[], rng: Rng): Question | null {
  const askedIds = new Set(asked.map(q => q.id));
  const last = asked[asked.length - 1]?.id;
  const counts = ruleCounts(asked);
  const spread = (ruleId: string | undefined) => (ruleId ? REPEAT_RULE_FACTOR ** (counts.get(ruleId) ?? 0) : 1);
  const freshness = (id: string) => (ctx.recent.has(id) ? RECENT_FACTOR : 1);

  if (setup.mode === 'call') {
    const all = callPool(setup, ctx);
    const unseen = all.filter(n => !askedIds.has(n.id));
    const pool = unseen.length > 0 ? unseen : all.filter(n => n.id !== last);
    if (pool.length === 0) return all.length > 0 ? { kind: 'call', id: all[0].id, noun: all[0] } : null;
    const noun = pool[
      drawIndex(rng, pool, n => levelWeight(n.level, setup) * freshness(n.id) * spread(ruleOf(n)?.id) * (setup.focus === 'any' && breaksRule(n) ? 2.5 : 1))
    ];
    return { kind: 'call', id: noun.id, noun };
  }

  if (setup.mode === 'breaker') {
    const all = breakerPool(setup, ctx);
    const unseen = all.filter(n => !askedIds.has(`breaker:${n.id}`));
    const pool = unseen.length > 0 ? unseen : all.filter(n => `breaker:${n.id}` !== last);
    const source = pool.length > 0 ? pool : all;
    if (source.length === 0) return null;
    const odd = source[drawIndex(rng, source, n => levelWeight(n.level, setup) * freshness(n.id) * spread(ruleOf(n)?.id))];
    const rule = ruleOf(odd) as Rule;
    const followers = shuffle(rng, followersOf(rule, ceiling(setup))).slice(0, 3);
    return { kind: 'breaker', id: `breaker:${odd.id}`, rule, options: shuffle(rng, [...followers, odd]), odd: odd.id };
  }

  const all = twinPool(setup, ctx);
  const unseen = all.filter(t => !askedIds.has(t.id));
  const pool = unseen.length > 0 ? unseen : all.filter(t => t.id !== last);
  const source = pool.length > 0 ? pool : all;
  if (source.length === 0) return null;
  const entry = source[drawIndex(rng, source, t => levelWeight(t.twin.level, setup) * freshness(t.id))];
  return { kind: 'twin', id: entry.id, twin: entry.twin, gender: entry.gender };
}

// ── the game ─────────────────────────────────────────────────────────────────

export type Phase = 'answering' | 'feedback' | 'over';
export type EndedBy = 'finished' | 'clock' | 'strikes';

export interface Attempt {
  question: Question;
  choice: Choice;
  correct: boolean;
  /** A hint was used, so the answer is right but not unaided. */
  hinted: boolean;
  points: number;
  /** A right answer on a word that breaks its rule. */
  caught: boolean;
}

export interface GameState {
  setup: Setup;
  ctx: Context;
  questions: Question[];
  index: number;
  phase: Phase;
  attempts: Attempt[];
  score: number;
  streak: number;
  bestStreak: number;
  /** A hint is on screen. */
  hintShown: boolean;
  /** The hint on screen was one that costs points. */
  hinted: boolean;
  strikes: number;
  /** Milliseconds left in a beat-the-clock round; null in a steady one. */
  remainingMs: number | null;
  endedBy: EndedBy | null;
  /** The last right answer in a beat-the-clock round, which skips straight on. */
  flash: Attempt | null;
}

export function createGame(setup: Setup, ctx: Context, rng: Rng): GameState {
  const questions: Question[] = [];
  const target = setup.pace === 'steady' ? Math.min(STEADY_SIZE, poolSize(setup, ctx)) : 1;
  while (questions.length < target) {
    const q = drawQuestion(setup, ctx, questions, rng);
    if (!q) break;
    questions.push(q);
  }
  return {
    setup,
    ctx,
    questions,
    index: 0,
    phase: questions.length > 0 ? 'answering' : 'over',
    attempts: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintShown: false,
    hinted: false,
    strikes: 0,
    remainingMs: setup.pace === 'blitz' ? BLITZ_MS : null,
    endedBy: questions.length > 0 ? null : 'finished',
    flash: null,
  };
}

export const currentQuestion = (g: GameState): Question | null => g.questions[g.index] ?? null;

export function isCorrect(q: Question, choice: Choice): boolean {
  if (q.kind === 'call') return choice === q.noun.gender;
  if (q.kind === 'breaker') return choice === q.odd;
  return choice === q.gender;
}

export interface Hint {
  text: string;
  /** The ending to underline in the word, when the hint is about one. */
  ending?: string;
  /** A hint that gives nothing away is free; one that points at the answer costs points. */
  free: boolean;
}

const article = (n: Noun): string => (n.gender === 'm' ? 'un' : 'une');
/** How a noun is written beside its article. A country is said with its preposition. */
export const phraseOf = (n: Noun): string => n.say ?? `${article(n)} ${n.fr}`;

export function hintFor(q: Question): Hint | null {
  if (q.kind === 'twin') return null;
  if (q.kind === 'breaker') return { text: 'Two of the four words are crossed out.', free: false };
  const rule = ruleOf(q.noun);
  if (!rule) return { text: 'Nothing in the spelling decides this one. Learn it together with its article.', free: true };
  if (rule.gender === null) return { text: rule.tip, free: true };
  const example = followersOf(rule, null).find(n => n.id !== q.noun.id);
  const watch = rule.strength === 'solid' ? '' : ' Careful: this rule has exceptions.';
  const lead = rule.kind === 'ending' ? `Words ending in ${rule.label}` : rule.label;
  return {
    text: `${lead}${example ? `, like ${phraseOf(example)}` : ''}.${watch}`,
    ending: rule.kind === 'ending' ? rule.endings.filter(e => q.noun.fr.toLowerCase().endsWith(e)).sort((a, b) => b.length - a.length)[0] : undefined,
    free: false,
  };
}

/** The words a hint crosses out in a rule-breaker: two that follow the rule. */
export function crossedOut(q: Question): string[] {
  if (q.kind !== 'breaker') return [];
  return q.options.filter(n => n.id !== q.odd).slice(0, 2).map(n => n.id);
}

export function takeHint(g: GameState): GameState {
  const q = currentQuestion(g);
  if (g.phase !== 'answering' || !q || g.hintShown || g.setup.pace === 'blitz') return g;
  const hint = hintFor(q);
  if (!hint) return g;
  return { ...g, hintShown: true, hinted: !hint.free };
}

export function hintAvailable(g: GameState): boolean {
  const q = currentQuestion(g);
  return g.phase === 'answering' && !!q && !g.hintShown && g.setup.pace === 'steady' && hintFor(q) !== null;
}

const isException = (q: Question): boolean => q.kind === 'breaker' || (q.kind === 'call' && breaksRule(q.noun));

function advance(g: GameState, rng: Rng): GameState {
  if (g.setup.pace === 'steady') {
    return g.index + 1 >= g.questions.length
      ? { ...g, phase: 'over', endedBy: 'finished' }
      : { ...g, index: g.index + 1, phase: 'answering', hintShown: false, hinted: false };
  }
  if (g.strikes >= MAX_STRIKES) return { ...g, phase: 'over', endedBy: 'strikes' };
  const questions = [...g.questions];
  const q = drawQuestion(g.setup, g.ctx, questions, rng);
  if (!q) return { ...g, phase: 'over', endedBy: 'finished' };
  questions.push(q);
  return { ...g, questions, index: questions.length - 1, phase: 'answering', hintShown: false, hinted: false };
}

export function answer(g: GameState, choice: Choice, rng: Rng): GameState {
  const q = currentQuestion(g);
  if (g.phase !== 'answering' || !q) return g;
  const correct = isCorrect(q, choice);
  const hinted = g.hinted;
  const caught = correct && isException(q);
  let points = 0;
  let streak = 0;
  if (correct) {
    points = hinted ? POINTS_HINTED : POINTS_RIGHT + streakBonus(g.streak) + (caught ? POINTS_EXCEPTION : 0);
    streak = hinted ? g.streak : g.streak + 1;
  }
  const attempt: Attempt = { question: q, choice, correct, hinted, points, caught };
  const base: GameState = {
    ...g,
    attempts: [...g.attempts, attempt],
    score: g.score + points,
    streak,
    bestStreak: Math.max(g.bestStreak, streak),
    strikes: correct ? g.strikes : g.strikes + 1,
    flash: null,
  };
  if (g.setup.pace === 'blitz' && correct) return { ...advance(base, rng), flash: attempt };
  return { ...base, phase: 'feedback' };
}

export function next(g: GameState, rng: Rng): GameState {
  if (g.phase !== 'feedback') return g;
  return advance({ ...g, flash: null }, rng);
}

/** Moves the clock on. It stands still while an answer is being read. */
export function tick(g: GameState, elapsedMs: number): GameState {
  if (g.setup.pace !== 'blitz' || g.phase !== 'answering' || g.remainingMs === null) return g;
  const left = g.remainingMs - Math.max(0, elapsedMs);
  return left <= 0 ? { ...g, remainingMs: 0, phase: 'over', endedBy: 'clock' } : { ...g, remainingMs: left };
}

// ── what the round comes to ──────────────────────────────────────────────────

export interface Summary {
  score: number;
  answered: number;
  right: number;
  /** Right without a hint. */
  unaided: number;
  /** Share of the answers that were right and unaided. */
  accuracy: number;
  bestStreak: number;
  stars: 0 | 1 | 2 | 3;
  caught: number;
  exceptionsSeen: number;
  endedBy: EndedBy | null;
  misses: Attempt[];
  /** How each rule fared this round, for the rules a question was about. */
  byRule: Map<string, { tried: number; right: number }>;
}

/** The rule an attempt counts towards: a twin counts towards 'twins'. */
export function attemptRuleId(q: Question): string {
  if (q.kind === 'twin') return 'twins';
  if (q.kind === 'breaker') return q.rule.id;
  return ruleOf(q.noun)?.id ?? 'no-rule';
}

export function summarise(g: GameState): Summary {
  const answered = g.attempts.length;
  const right = g.attempts.filter(a => a.correct).length;
  const unaided = g.attempts.filter(a => a.correct && !a.hinted).length;
  const accuracy = answered === 0 ? 0 : unaided / answered;
  const byRule = new Map<string, { tried: number; right: number }>();
  for (const a of g.attempts) {
    const id = attemptRuleId(a.question);
    const entry = byRule.get(id) ?? { tried: 0, right: 0 };
    entry.tried += 1;
    if (a.correct && !a.hinted) entry.right += 1;
    byRule.set(id, entry);
  }
  return {
    score: g.score,
    answered,
    right,
    unaided,
    accuracy,
    bestStreak: g.bestStreak,
    stars: g.setup.pace === 'steady' ? starsFromAccuracy(accuracy, answered) : starsFromCount(right, BLITZ_STAR_COUNTS),
    caught: g.attempts.filter(a => a.caught).length,
    exceptionsSeen: g.attempts.filter(a => isException(a.question)).length,
    endedBy: g.endedBy,
    misses: g.attempts.filter(a => !a.correct),
    byRule,
  };
}

/** The slip id an attempt feeds in "my case file". */
export function slipIdOf(q: Question): string {
  if (q.kind === 'twin') return twinSlipId(q.twin, q.gender);
  if (q.kind === 'breaker') return q.odd;
  return q.noun.id;
}

export type Outcome = 'miss' | 'clean' | 'assisted';
export const outcomeOf = (a: Attempt): Outcome => (!a.correct ? 'miss' : a.hinted ? 'assisted' : 'clean');
