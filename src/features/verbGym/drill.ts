import { conjugate, formsFor, subjectsFor } from '../../domain/conjugation/conjugate';
import type { Conjugation, FormId, Level, SubjectId, Verb, VerbTag } from '../../domain/conjugation/types';
import { VERBS, findVerb } from '../../data/verbs';
import { FORM_INFO, hasSubject } from './forms';
import { editDistance } from './judge';
import { phraseSoundKey } from './sound';

/**
 * Verb Gym's drill generator: pure, seeded, no clock and no `Math.random`.
 * It never ends — the next question is drawn from every (verb, form) pair the
 * setup allows, leaning towards what the learner has slipped on and away from
 * what they just had.
 */

export type Mode = 'type' | 'say' | 'hear' | 'mixed';
/** How one question is answered. */
export type AnswerMode = 'type' | 'say' | 'hear-spell' | 'hear-tense';
export type PoolId = 'all' | 'regular-er' | 'regular-ir' | 'regular-re' | 'spelling' | 'irregular' | 'etre' | 'reflexive';
export type Focus = 'any' | 'slips';

export interface Setup {
  mode: Mode;
  /** Verbs at this level or easier. */
  level: Level;
  forms: FormId[];
  pool: PoolId;
  focus: Focus;
  /** Drill this one verb (from its table) instead of a pool; never saved as the last setup. */
  only?: string;
}

export interface Choice {
  id: string;
  label: string;
}

export interface Question {
  inf: string;
  form: FormId;
  subject: SubjectId | null;
  mode: AnswerMode;
  /** For the two hear modes: the choices (in the order shown) and which is right. */
  options?: Choice[];
  correctId?: string;
}

export interface Capabilities {
  /** Speech recognition is available and the device is online. */
  say: boolean;
  /** The browser can say French. */
  hear: boolean;
}

export const POOLS: { id: PoolId; label: string; note: string; tag: VerbTag | null }[] = [
  { id: 'all', label: 'All verbs', note: 'Every verb at your level', tag: null },
  { id: 'regular-er', label: 'Regular -er', note: 'parler, aimer, habiter', tag: 'regular-er' },
  { id: 'regular-ir', label: 'Regular -ir', note: 'finir, choisir, réussir', tag: 'regular-ir' },
  { id: 'regular-re', label: 'Regular -re', note: 'vendre, attendre, perdre', tag: 'regular-re' },
  { id: 'spelling', label: 'Spelling changes', note: 'manger, acheter, appeler, payer', tag: 'spelling' },
  { id: 'irregular', label: 'Irregular', note: 'être, aller, prendre, venir', tag: 'irregular' },
  { id: 'etre', label: 'Être verbs', note: 'aller, partir, arriver, naître', tag: 'etre' },
  { id: 'reflexive', label: 'Reflexive', note: 'se lever, s’habiller', tag: 'reflexive' },
];

const LEVEL_RANK: Record<Level, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };
export const ROUND_FLOOR = 8;
/** "My slips" needs at least this many (verb, tense) pairs. */
export const MIN_SLIPS = 3;
export const RECENT_VERBS = 8;
export const RECENT_QUESTIONS = 24;

export interface Pair {
  verb: Verb;
  form: FormId;
}

export const slipId = (inf: string, form: FormId): string => `${inf}|${form}`;
export const questionKey = (q: Pick<Question, 'inf' | 'form' | 'subject'>): string => `${q.inf}|${q.form}|${q.subject ?? '-'}`;

export function parseSlipId(id: string): { verb: Verb; form: FormId } | null {
  const [inf, form] = id.split('|');
  const verb = findVerb(inf);
  if (!verb || !form || !formsFor(verb).includes(form as FormId)) return null;
  return { verb, form: form as FormId };
}

/** Every (verb, form) the setup can draw from. */
export function buildPairs(setup: Setup, slips: ReadonlySet<string>): Pair[] {
  if (setup.only) {
    const verb = findVerb(setup.only);
    if (!verb) return [];
    const has = new Set(formsFor(verb));
    return setup.forms.filter(f => has.has(f)).map(form => ({ verb, form }));
  }
  if (setup.focus === 'slips') {
    return [...slips].flatMap(id => {
      const p = parseSlipId(id);
      return p ? [p] : [];
    });
  }
  const tag = POOLS.find(p => p.id === setup.pool)?.tag ?? null;
  const out: Pair[] = [];
  for (const verb of VERBS) {
    if (LEVEL_RANK[verb.level] > LEVEL_RANK[setup.level]) continue;
    if (tag && !verb.tags.includes(tag)) continue;
    const has = new Set(formsFor(verb));
    for (const form of setup.forms) if (has.has(form)) out.push({ verb, form });
  }
  return out;
}

export function canStart(setup: Setup, pairs: readonly Pair[]): boolean {
  if (setup.forms.length === 0 && setup.focus === 'any') return false;
  if (setup.only) return pairs.length >= 3;
  return pairs.length >= (setup.focus === 'slips' ? MIN_SLIPS : ROUND_FLOOR);
}

/** The subjects a form is drilled with. The passé simple is a reading tense: third person only. */
export function drillSubjects(verb: Verb, form: FormId): (SubjectId | null)[] {
  if (!hasSubject(form)) return [null];
  const all = subjectsFor(verb, form);
  return form === 'passe-simple' ? all.filter(s => s === 'il' || s === 'elle' || s === 'on' || s === 'ils' || s === 'elles') : all;
}

/** mulberry32: a small seeded generator, so a run can be replayed in a test. */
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

export function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface Context {
  slips: ReadonlySet<string>;
  /** Question keys asked lately, newest last. */
  recent: readonly string[];
  caps: Capabilities;
}

function weighted<T>(items: readonly T[], weight: (t: T) => number, random: () => number): T {
  let total = 0;
  const w = items.map(i => {
    const x = Math.max(0, weight(i));
    total += x;
    return x;
  });
  if (total <= 0) return items[Math.floor(random() * items.length)];
  let r = random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= w[i];
    if (r < 0) return items[i];
  }
  return items[items.length - 1];
}

/** Which ways of answering a setup offers, given what the device can do. */
export function availableModes(setup: Setup, caps: Capabilities): AnswerMode[] {
  const hearTense = setup.forms.filter(f => hasSubject(f) && f !== 'imperatif').length >= 3;
  const hear: AnswerMode[] = caps.hear ? (hearTense ? ['hear-spell', 'hear-tense'] : ['hear-spell']) : [];
  const say: AnswerMode[] = caps.say ? ['say'] : [];
  switch (setup.mode) {
    case 'type': return ['type'];
    case 'say': return say.length ? say : ['type'];
    case 'hear': return hear.length ? hear : ['type'];
    case 'mixed': return ['type', ...say, ...hear];
  }
}

const MIXED_WEIGHT: Record<AnswerMode, number> = { type: 5, say: 2, 'hear-spell': 2, 'hear-tense': 1.5 };

/**
 * The next question. `pairs` comes from `buildPairs`; the previous few verbs
 * and questions are avoided, slips are four times as likely.
 */
export function pickQuestion(setup: Setup, pairs: readonly Pair[], ctx: Context, random: () => number): Question | null {
  if (pairs.length === 0) return null;
  const recentKeys = new Set(ctx.recent.slice(-RECENT_QUESTIONS));
  const recentVerbs = new Set(ctx.recent.slice(-RECENT_VERBS).map(k => k.split('|')[0]));
  const last = ctx.recent[ctx.recent.length - 1]?.split('|')[0];

  const pair = weighted(
    pairs,
    p => {
      if (pairs.length > 1 && p.verb.inf === last) return 0;
      let w = ctx.slips.has(slipId(p.verb.inf, p.form)) ? 4 : 1;
      if (recentVerbs.has(p.verb.inf)) w *= 0.1;
      return w;
    },
    random,
  );

  const subjects = drillSubjects(pair.verb, pair.form);
  if (subjects.length === 0) return null;
  let subject = subjects[Math.floor(random() * subjects.length)];
  for (let tries = 0; tries < 4 && recentKeys.has(questionKey({ inf: pair.verb.inf, form: pair.form, subject })); tries++) {
    subject = subjects[Math.floor(random() * subjects.length)];
  }

  const modes = availableModes(setup, ctx.caps);
  const mode = setup.mode === 'mixed' ? weighted(modes, m => MIXED_WEIGHT[m], random) : modes[Math.floor(random() * modes.length)];
  const base: Question = { inf: pair.verb.inf, form: pair.form, subject, mode: 'type' };

  if (mode === 'hear-spell' || mode === 'hear-tense') {
    const hear = mode === 'hear-tense'
      ? buildHearTense(pair.verb, pair.form, subject, setup.forms, random)
      : buildHearSpell(pair.verb, pair.form, subject, random);
    if (hear) return { ...base, mode, ...hear };
    // a form with no good distractors (a participle, a one-form verb) is typed instead
    return setup.mode === 'hear' && ctx.caps.say ? { ...base, mode: 'say' } : base;
  }
  return { ...base, mode };
}

// ── the two ways of hearing ─────────────────────────────────────────────────

/** What is said aloud for a form: the whole phrase, subject and all. */
export function spokenText(c: Conjugation): string {
  return c.phrase;
}

interface Hear {
  options: Choice[];
  correctId: string;
}

/**
 * "Which did you hear?": the right phrase and three others from the same verb
 * that *sound different* (never mange / manges / mangent), chosen to be the
 * nearest in spelling so the ear has to work.
 */
export function buildHearSpell(verb: Verb, form: FormId, subject: SubjectId | null, random: () => number): Hear | null {
  const correct = conjugate(verb, form, subject);
  if (!correct) return null;
  const taken = new Set<string>([phraseSoundKey(subject, correct.answer)]);
  const pool: { phrase: string; key: string; score: number }[] = [];
  for (const f of formsFor(verb)) {
    if (f === 'passe-simple' && form !== 'passe-simple') continue;
    const subjects = hasSubject(f) ? subjectsFor(verb, f) : [null];
    for (const s of subjects) {
      const c = conjugate(verb, f, s);
      if (!c || c.phrase === correct.phrase) continue;
      const key = phraseSoundKey(s, c.answer);
      if (taken.has(key)) continue;
      pool.push({ phrase: c.phrase, key, score: editDistance(c.phrase, correct.phrase) + random() * 1.5 });
    }
  }
  pool.sort((a, b) => a.score - b.score);
  const picked: typeof pool = [];
  for (const p of pool) {
    if (taken.has(p.key)) continue;
    taken.add(p.key);
    picked.push(p);
    if (picked.length === 3) break;
  }
  if (picked.length < 3) return null;
  const options = shuffled([{ id: correct.phrase, label: correct.phrase }, ...picked.map(p => ({ id: p.phrase, label: p.phrase }))], random);
  return { options, correctId: correct.phrase };
}

/**
 * "Which tense was it?": the right tense and up to three others from the
 * setup — but never one whose form for this verb and subject sounds the same
 * as the right answer, so the question always has exactly one answer.
 */
export function buildHearTense(verb: Verb, form: FormId, subject: SubjectId | null, forms: readonly FormId[], random: () => number): Hear | null {
  if (!hasSubject(form) || form === 'imperatif' || !subject) return null;
  const correct = conjugate(verb, form, subject);
  if (!correct) return null;
  const key = phraseSoundKey(subject, correct.answer);
  const others: FormId[] = [];
  for (const f of forms) {
    if (f === form || !hasSubject(f) || f === 'imperatif') continue;
    const c = conjugate(verb, f, subject);
    if (!c || phraseSoundKey(subject, c.answer) === key) continue;
    others.push(f);
  }
  if (others.length < 2) return null;
  const chosen = shuffled(others, random).slice(0, 3);
  const options = shuffled([form, ...chosen].map(f => ({ id: f, label: FORM_INFO[f].fr })), random);
  return { options, correctId: form };
}
