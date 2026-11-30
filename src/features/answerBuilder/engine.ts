import {
  CONNECTIVES, RELATION_NOTE, promptsAt,
  type Frame, type Level, type Line, type Prompt, type Relation, type SlotKind, type TopicKey,
} from '../../data/answerBuilder';

/**
 * Answer Builder's rules, pure and seeded: no clock, no storage, no
 * randomness except the generator you pass in. The screen only owns taps.
 *
 * A question is one prompt turned into five *offers* (three cards per part:
 * the one that belongs and two that teach what the part is not). The learner
 * builds the answer in `BUILD_ORDER`; a wrong card is explained and taken off
 * the table, a right card joins the answer. There is no mark, no band and no
 * score anywhere: what the engine counts is the structures in the answer.
 */

export type Rng = () => number;

/** mulberry32: a small, well-spread seeded generator. */
export function seededRandom(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The order the learner picks in: the linking word comes last because it joins two parts that must already be there. */
export const BUILD_ORDER: readonly SlotKind[] = ['opinion', 'reason', 'example', 'timeFrame', 'connective'];
/** The order the answer is said in. */
export const SPEAK_ORDER: readonly SlotKind[] = ['opinion', 'reason', 'example', 'connective', 'timeFrame'];

// ── Setup ────────────────────────────────────────────────────────────────────

export type Practice = 'whole' | 'opinion-reason' | 'examples' | 'time-frames' | 'linking';

export const PRACTICES: readonly { id: Practice; label: string; note: string; fill: readonly SlotKind[] }[] = [
  { id: 'whole', label: 'Whole answer', note: 'Build all five parts', fill: BUILD_ORDER },
  { id: 'opinion-reason', label: 'Opinion and reason', note: 'Say what you think, then why', fill: ['opinion', 'reason'] },
  { id: 'examples', label: 'Examples', note: 'Show your point with a real detail', fill: ['example'] },
  { id: 'time-frames', label: 'Time frames', note: 'Move to the past or the future', fill: ['timeFrame'] },
  { id: 'linking', label: 'Linking words', note: 'Join one idea to the next', fill: ['connective'] },
];

export interface Setup {
  level: Level;
  practice: Practice;
  /** Show the English under each French card. */
  english: boolean;
}

export const DEFAULT_SETUP: Setup = { level: 'A2', practice: 'whole', english: true };

/** The practice that drills each part, for "Practise this" after a part tripped the learner. */
export const practiceForSlot: Record<SlotKind, Practice> = {
  opinion: 'opinion-reason',
  reason: 'opinion-reason',
  example: 'examples',
  timeFrame: 'time-frames',
  connective: 'linking',
};

export const practiceFill = (p: Practice): readonly SlotKind[] => PRACTICES.find(x => x.id === p)?.fill ?? BUILD_ORDER;

/** Answers in a round: a whole answer is long, a single part is quick. */
export const roundLength = (p: Practice): number => (p === 'whole' ? 5 : p === 'opinion-reason' ? 6 : 8);

// ── Cards and questions ──────────────────────────────────────────────────────

/** What is wrong with a card that does not belong. A connective's trap is the relation it signals. */
export type Trap = 'reason' | 'fact' | 'opinion' | 'offTopic' | 'repeat' | 'otherFrame' | 'mismatch' | Relation;

export interface Card {
  id: string;
  fr: string;
  en: string;
  /** The exact words of `fr` that carry the structure, for the card that belongs. */
  signal: string | null;
  /** Null for the card that belongs. */
  trap: Trap | null;
}

export interface Question {
  promptId: string;
  topic: TopicKey;
  level: Level;
  fr: string;
  en: string;
  seed: Line;
  /** The second time frame this answer goes to. */
  frame: Frame;
  /** How the second-time-frame sentence relates to what came before it. */
  relation: Relation;
  offers: Record<SlotKind, Card[]>;
  /** Parts already in the answer (a practice session builds only some). */
  given: SlotKind[];
}

const RELATIONS: readonly Relation[] = ['addition', 'contrast', 'consequence'];

export function buildQuestion(prompt: Prompt, frame: Frame, fill: readonly SlotKind[], rng: Rng): Question {
  const set = prompt[frame];
  const other = prompt[frame === 'past' ? 'future' : 'past'];
  const id = prompt.id;
  const card = (slot: string, tag: string, line: Line, signal: string | null, trap: Trap | null): Card => ({
    id: `${id}.${slot}.${tag}`, fr: line.fr, en: line.en, signal, trap,
  });

  const connectiveCards = RELATIONS.map(rel => {
    const options = CONNECTIVES[prompt.level][rel];
    const pick = options[Math.floor(rng() * options.length)];
    const isRight = rel === set.relation;
    return card('connective', rel, pick, isRight ? pick.fr : null, isRight ? null : rel);
  });

  const offers: Record<SlotKind, Card[]> = {
    opinion: [
      card('opinion', 'r', prompt.opinion.right, prompt.opinion.right.signal, null),
      card('opinion', 'd1', prompt.opinion.wrong[0], null, 'reason'),
      card('opinion', 'd2', prompt.opinion.wrong[1], null, 'fact'),
    ],
    reason: [
      card('reason', 'r', prompt.reason.right, prompt.reason.right.signal, null),
      card('reason', 'd1', prompt.reason.wrong[0], null, 'opinion'),
      card('reason', 'd2', prompt.reason.wrong[1], null, 'offTopic'),
    ],
    example: [
      card('example', 'r', prompt.example.right, prompt.example.right.signal, null),
      card('example', 'd1', prompt.example.wrong[0], null, 'repeat'),
      card('example', 'd2', prompt.example.wrong[1], null, 'offTopic'),
    ],
    timeFrame: [
      card('timeFrame', `${frame}.r`, set.right, set.right.signal, null),
      card('timeFrame', `${frame === 'past' ? 'future' : 'past'}.r`, other.right, null, 'otherFrame'),
      card('timeFrame', `${frame}.d`, set.mismatch, null, 'mismatch'),
    ],
    connective: connectiveCards,
  };
  for (const slot of BUILD_ORDER) offers[slot] = shuffle(offers[slot], rng);

  return {
    promptId: id,
    topic: prompt.topic,
    level: prompt.level,
    fr: prompt.fr,
    en: prompt.en,
    seed: prompt.seed,
    frame,
    relation: set.relation,
    offers,
    given: BUILD_ORDER.filter(k => !fill.includes(k)),
  };
}

export const rightCard = (q: Question, slot: SlotKind): Card => q.offers[slot].find(c => c.trap === null) as Card;

/**
 * The prompts for one round: this level only, not the ones seen lately, a
 * different topic each where the bank allows, and a second time frame that
 * never repeats three times running.
 */
export function createRound(setup: Setup, rng: Rng, recent: readonly string[] = []): Question[] {
  const pool = promptsAt(setup.level);
  const n = Math.min(roundLength(setup.practice), pool.length);
  const recentSet = new Set(recent);
  const shuffled = shuffle(pool, rng);
  // Not seen lately beats a new topic: the fresh prompts are used up before any stale one is.
  const tiers = [shuffled.filter(p => !recentSet.has(p.id)), shuffled.filter(p => recentSet.has(p.id))];

  const chosen: Prompt[] = [];
  const topics = new Set<TopicKey>();
  for (const tier of tiers) {
    for (const p of tier) {
      if (chosen.length < n && !topics.has(p.topic)) {
        chosen.push(p);
        topics.add(p.topic);
      }
    }
    for (const p of tier) {
      if (chosen.length < n && !chosen.includes(p)) chosen.push(p);
    }
  }

  const fill = practiceFill(setup.practice);
  const frames: Frame[] = [];
  return shuffle(chosen, rng).map(prompt => {
    let frame: Frame = rng() < 0.5 ? 'past' : 'future';
    const [a, b] = [frames[frames.length - 1], frames[frames.length - 2]];
    if (a && a === b && a === frame) frame = frame === 'past' ? 'future' : 'past';
    frames.push(frame);
    return buildQuestion(prompt, frame, fill, rng);
  });
}

// ── Building one answer ──────────────────────────────────────────────────────

export interface PlayState {
  q: Question;
  placed: Partial<Record<SlotKind, Card>>;
  /** Card ids picked for a part that did not belong, per part. */
  wrong: Partial<Record<SlotKind, string[]>>;
}

export function start(q: Question): PlayState {
  const placed: PlayState['placed'] = {};
  for (const slot of q.given) placed[slot] = rightCard(q, slot);
  return { q, placed, wrong: {} };
}

/** The part the learner is choosing now, or null once the answer is built. */
export function activeSlot(s: PlayState): SlotKind | null {
  return BUILD_ORDER.find(k => !s.placed[k]) ?? null;
}

export const isBuilt = (s: PlayState): boolean => activeSlot(s) === null;

/** The parts the learner chose (not the ones given), in build order. */
export const playedSlots = (q: Question): SlotKind[] => BUILD_ORDER.filter(k => !q.given.includes(k));

/** Parts where a wrong card was picked before the right one. */
export const missedSlots = (s: PlayState): SlotKind[] => playedSlots(s.q).filter(k => (s.wrong[k]?.length ?? 0) > 0);

export interface Pick {
  state: PlayState;
  slot: SlotKind | null;
  card: Card | null;
  /** True when the card belongs and joined the answer. */
  ok: boolean;
  /** Why a wrong card does not belong, or why a right one does. Null when the tap did nothing. */
  message: string | null;
}

export function pick(s: PlayState, cardId: string): Pick {
  const slot = activeSlot(s);
  const card = slot ? s.q.offers[slot].find(c => c.id === cardId) ?? null : null;
  if (!slot || !card || (s.wrong[slot] ?? []).includes(card.id)) return { state: s, slot, card: null, ok: false, message: null };
  if (card.trap === null) {
    return { state: { ...s, placed: { ...s.placed, [slot]: card } }, slot, card, ok: true, message: explainRight(s.q, slot, card) };
  }
  return {
    state: { ...s, wrong: { ...s.wrong, [slot]: [...(s.wrong[slot] ?? []), card.id] } },
    slot,
    card,
    ok: false,
    message: explainWrong(s.q, slot, card),
  };
}

// ── Saying why ───────────────────────────────────────────────────────────────

const quote = (text: string) => `“${text.replace(/[,.]$/, '')}”`;

export function explainWrong(q: Question, slot: SlotKind, card: Card): string {
  switch (card.trap) {
    case 'reason':
      return 'That gives a reason, not an opinion. Say what you think first; the reason comes next.';
    case 'fact':
      return 'That is a fact. It does not say what you think, so there is no opinion in it.';
    case 'opinion':
      return 'That says it is good, but not why. A reason answers “why?”: parce que, car, puisque.';
    case 'offTopic':
      return slot === 'reason'
        ? 'That is a reason, but not for what you just said.'
        : 'That is an example of something else. An example has to show your own point.';
    case 'repeat':
      return 'That says the reason again in other words. An example brings something new: a moment, a place, a person.';
    case 'otherFrame':
      return q.frame === 'past'
        ? 'That one looks ahead, to the future. This answer is going back to the past.'
        : 'That one looks back, to the past. This answer is looking ahead to the future.';
    case 'mismatch':
      return q.frame === 'past'
        ? 'The time word is about the past, but the verb is still in the present. The verb has to be in a past tense too.'
        : 'The time word is about the future, but the verb is in the past. The verb has to look ahead too.';
    case 'addition':
    case 'contrast':
    case 'consequence':
      return `${quote(card.fr)} ${RELATION_NOTE[card.trap].signals}. Here the next part ${RELATION_NOTE[q.relation].means}.`;
    default:
      return '';
  }
}

export function explainRight(q: Question, slot: SlotKind, card: Card): string {
  const said = card.signal ? ` The words that carry it: ${quote(card.signal)}.` : '';
  switch (slot) {
    case 'opinion':
      return `That says what you think.${said}`;
    case 'reason':
      return `That answers “why?”.${said}`;
    case 'example':
      return `That is something real that shows your point.${said}`;
    case 'timeFrame':
      return q.frame === 'past'
        ? `Now the answer reaches the past: the verb is in a past tense.${said}`
        : `Now the answer reaches the future: the verb looks ahead.${said}`;
    case 'connective':
      return `${quote(card.fr)} ${RELATION_NOTE[q.relation].signals}: the next part ${RELATION_NOTE[q.relation].means}.`;
  }
}

// ── Reading the answer back ──────────────────────────────────────────────────

const lowerFirst = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s);

export interface Sentence {
  text: string;
  /** Words in `text` that carry a structure, in the order they should be shown in bold. */
  signals: string[];
}

/** The built answer as four sentences, or null while a part is missing. */
export function sentences(s: PlayState): Sentence[] | null {
  const { opinion, reason, example, timeFrame, connective } = s.placed;
  if (!opinion || !reason || !example || !timeFrame || !connective) return null;
  return [
    { text: s.q.seed.fr, signals: [] },
    { text: `${opinion.fr} ${reason.fr}.`, signals: [opinion.signal, reason.signal].filter((x): x is string => !!x) },
    { text: example.fr, signals: example.signal ? [example.signal] : [] },
    { text: `${connective.fr} ${lowerFirst(timeFrame.fr)}`, signals: [connective.signal, timeFrame.signal].filter((x): x is string => !!x) },
  ];
}

export function answerText(s: PlayState): string | null {
  return sentences(s)?.map(x => x.text).join(' ') ?? null;
}

/** The answer's text broken into pieces so the signal words can be shown in bold. */
export function splitBySignals(text: string, signals: readonly string[]): { text: string; signal: boolean }[] {
  const spans: [number, number][] = [];
  for (const sig of signals) {
    const at = text.indexOf(sig);
    if (at >= 0 && !spans.some(([a, b]) => at < b && at + sig.length > a)) spans.push([at, at + sig.length]);
  }
  spans.sort((x, y) => x[0] - y[0]);
  const out: { text: string; signal: boolean }[] = [];
  let cursor = 0;
  for (const [a, b] of spans) {
    if (a > cursor) out.push({ text: text.slice(cursor, a), signal: false });
    out.push({ text: text.slice(a, b), signal: true });
    cursor = b;
  }
  if (cursor < text.length) out.push({ text: text.slice(cursor), signal: false });
  return out.length ? out : [{ text, signal: false }];
}

const countWords = (text: string) => text.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const countSentences = (text: string) => text.split(/[.!?]+(?:\s|$)/).filter(x => x.trim() !== '').length;

export interface Stats {
  words: number;
  sentences: number;
  /** Time frames the answer is in. */
  frames: ('present' | Frame)[];
  /** Of the five parts, how many are in the answer. */
  parts: number;
}

/** The plain answer next to the one that was built: the whole point of the game, in four numbers each. */
export function comparison(s: PlayState): { plain: Stats; built: Stats } {
  const plain: Stats = {
    words: countWords(s.q.seed.fr),
    sentences: countSentences(s.q.seed.fr),
    frames: ['present'],
    parts: 0,
  };
  const text = answerText(s) ?? s.q.seed.fr;
  const parts = BUILD_ORDER.filter(k => s.placed[k]).length;
  const built: Stats = {
    words: countWords(text),
    sentences: countSentences(text),
    frames: s.placed.timeFrame ? ['present', s.q.frame] : ['present'],
    parts,
  };
  return { plain, built };
}

/** The parts in the answer with the words that carry each, in the order they are said. */
export function structuresIn(s: PlayState): { slot: SlotKind; signal: string | null }[] {
  return SPEAK_ORDER.filter(k => s.placed[k]).map(k => ({ slot: k, signal: (s.placed[k] as Card).signal }));
}

/** The French of each part, in the order said, for matching against what the browser heard. */
export function spokenParts(s: PlayState): { slot: SlotKind; text: string }[] {
  return SPEAK_ORDER.filter(k => s.placed[k]).map(k => ({ slot: k, text: (s.placed[k] as Card).fr }));
}
