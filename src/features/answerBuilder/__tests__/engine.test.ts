import { describe, expect, it } from 'vitest';
import { PROMPTS, findPrompt, promptsAt } from '../../../data/answerBuilder';
import {
  BUILD_ORDER, PRACTICES, SPEAK_ORDER, activeSlot, answerText, buildQuestion, comparison, createRound, isBuilt, missedSlots, pick,
  playedSlots, practiceFill, rightCard, roundLength, seededRandom, sentences, shuffle, spokenParts, splitBySignals, start, structuresIn,
  type PlayState, type Question,
} from '../engine';

const prompt = (id: string) => findPrompt(id)!;
const question = (id = 'ab-free-1', frame: 'past' | 'future' = 'past', fill = BUILD_ORDER, seed = 7): Question =>
  buildQuestion(prompt(id), frame, fill, seededRandom(seed));

/** Picks every right card in build order. */
function buildClean(q: Question): PlayState {
  let s = start(q);
  for (let slot = activeSlot(s); slot; slot = activeSlot(s)) s = pick(s, rightCard(q, slot).id).state;
  return s;
}

describe('seeded randomness', () => {
  it('is repeatable and spread out', () => {
    const a = seededRandom(5);
    const b = seededRandom(5);
    const xs = Array.from({ length: 50 }, () => a());
    expect(xs).toEqual(Array.from({ length: 50 }, () => b()));
    expect(xs.every(x => x >= 0 && x < 1)).toBe(true);
    expect(new Set(xs).size).toBe(50);
  });

  it('shuffles without losing or inventing anything', () => {
    const out = shuffle([1, 2, 3, 4, 5, 6], seededRandom(3));
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('a question', () => {
  it.each(PROMPTS.flatMap(p => (['past', 'future'] as const).map(f => [p.id, f] as const)))('%s (%s) offers three cards a part, one that belongs', (id, frame) => {
    const q = question(id, frame);
    for (const slot of BUILD_ORDER) {
      const cards = q.offers[slot];
      expect(cards, slot).toHaveLength(3);
      expect(new Set(cards.map(c => c.id)).size).toBe(3);
      expect(cards.filter(c => c.trap === null), slot).toHaveLength(1);
      expect(rightCard(q, slot).signal, slot).toBeTruthy();
      for (const c of cards.filter(x => x.trap !== null)) expect(c.signal).toBeNull();
    }
  });

  it('offers one linking word of each relation, and the right one is the relation of the time-frame sentence', () => {
    for (const p of PROMPTS) {
      for (const frame of ['past', 'future'] as const) {
        const q = buildQuestion(p, frame, BUILD_ORDER, seededRandom(11));
        expect(q.relation).toBe(p[frame].relation);
        expect(q.offers.connective.map(c => c.trap ?? q.relation).sort()).toEqual(['addition', 'consequence', 'contrast']);
        expect(rightCard(q, 'connective').id.endsWith(q.relation)).toBe(true);
      }
    }
  });

  it('offers the other time frame as a decoy for the time-frame part', () => {
    const q = question('ab-free-1', 'past');
    const traps = q.offers.timeFrame.map(c => c.trap).sort();
    expect(traps).toEqual([null, 'mismatch', 'otherFrame'].sort());
    expect(q.offers.timeFrame.find(c => c.trap === 'otherFrame')!.fr).toBe(prompt('ab-free-1').future.right.fr);
  });

  it('does not always put the right card first', () => {
    const positions = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) {
      const q = question('ab-school-1', 'future', BUILD_ORDER, seed);
      positions.add(q.offers.reason.findIndex(c => c.trap === null));
    }
    expect(positions).toEqual(new Set([0, 1, 2]));
  });

  it('is the same question for the same seed', () => {
    expect(question('ab-tech-2', 'future', BUILD_ORDER, 99)).toEqual(question('ab-tech-2', 'future', BUILD_ORDER, 99));
  });
});

describe('building one answer', () => {
  it('goes through the parts in order and ends built', () => {
    const q = question();
    let s = start(q);
    const seen: string[] = [];
    for (let slot = activeSlot(s); slot; slot = activeSlot(s)) {
      seen.push(slot);
      s = pick(s, rightCard(q, slot).id).state;
    }
    expect(seen).toEqual([...BUILD_ORDER]);
    expect(isBuilt(s)).toBe(true);
    expect(missedSlots(s)).toEqual([]);
  });

  it('explains a wrong card, takes it off, and counts the part as missed', () => {
    const q = question('ab-free-2', 'future');
    const s0 = start(q);
    const wrong = q.offers.opinion.find(c => c.trap === 'reason')!;
    const r = pick(s0, wrong.id);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/reason, not an opinion/);
    expect(r.state.placed.opinion).toBeUndefined();
    expect(activeSlot(r.state)).toBe('opinion');
    // picking the same wrong card again does nothing
    const again = pick(r.state, wrong.id);
    expect(again.message).toBeNull();
    expect(again.state).toBe(r.state);
    expect(missedSlots(r.state)).toEqual(['opinion']);
    const done = pick(r.state, rightCard(q, 'opinion').id);
    expect(done.ok).toBe(true);
    expect(done.message).toMatch(/what you think/);
    expect(activeSlot(done.state)).toBe('reason');
  });

  it('ignores a card that is not on offer for the part being built', () => {
    const q = question();
    const s = start(q);
    const later = rightCard(q, 'example');
    const r = pick(s, later.id);
    expect(r.ok).toBe(false);
    expect(r.message).toBeNull();
    expect(r.state).toBe(s);
    expect(pick(s, 'nope').message).toBeNull();
  });

  it('says why every kind of decoy fails, in words a learner can use', () => {
    const seen = new Map<string, string>();
    for (const p of PROMPTS) {
      for (const frame of ['past', 'future'] as const) {
        const q = buildQuestion(p, frame, BUILD_ORDER, seededRandom(21));
        let s = start(q);
        for (let slot = activeSlot(s); slot; slot = activeSlot(s)) {
          for (const c of q.offers[slot].filter(x => x.trap !== null)) {
            const r = pick(s, c.id);
            expect(r.message, `${p.id} ${slot} ${c.trap}`).toBeTruthy();
            expect(r.message).not.toMatch(/undefined|\[object/);
            seen.set(`${slot}/${c.trap}`, r.message as string);
            s = r.state;
          }
          s = pick(s, rightCard(q, slot).id).state;
        }
      }
    }
    expect([...seen.keys()].sort()).toEqual([
      'connective/addition', 'connective/consequence', 'connective/contrast',
      'example/offTopic', 'example/repeat',
      'opinion/fact', 'opinion/reason',
      'reason/offTopic', 'reason/opinion',
      'timeFrame/mismatch', 'timeFrame/otherFrame',
    ]);
  });

  it('names the relation of a wrong linking word and of the right one', () => {
    const q = question('ab-free-2', 'past'); // contrast
    expect(q.relation).toBe('contrast');
    let s = start(q);
    for (const slot of ['opinion', 'reason', 'example', 'timeFrame'] as const) s = pick(s, rightCard(q, slot).id).state;
    const plus = q.offers.connective.find(c => c.trap === 'addition')!;
    const wrong = pick(s, plus.id).message!;
    expect(wrong).toContain(`“${plus.fr.replace(/,$/, '')}”`);
    expect(wrong).toMatch(/adds another idea/);
    expect(wrong).toMatch(/goes against what you just said/);
    const ok = pick(s, rightCard(q, 'connective').id);
    expect(ok.message).toMatch(/contrast/);
  });

  it('puts a different time-frame message on a past answer and a future one', () => {
    const past = question('ab-free-1', 'past');
    const future = question('ab-free-1', 'future');
    const msg = (q: Question, trap: string) => {
      let s = start(q);
      for (const slot of ['opinion', 'reason', 'example'] as const) s = pick(s, rightCard(q, slot).id).state;
      return pick(s, q.offers.timeFrame.find(c => c.trap === trap)!.id).message;
    };
    expect(msg(past, 'otherFrame')).toMatch(/future/);
    expect(msg(future, 'otherFrame')).toMatch(/past/);
    expect(msg(past, 'mismatch')).toMatch(/still in the present/);
    expect(msg(future, 'mismatch')).toMatch(/verb is in the past/);
  });
});

describe('reading the answer back', () => {
  it('has no text until every part is in', () => {
    const q = question();
    expect(answerText(start(q))).toBeNull();
    expect(sentences(start(q))).toBeNull();
  });

  it('joins four clean sentences, with the opinion and its reason in one', () => {
    const q = question('ab-free-1', 'past');
    const s = buildClean(q);
    const text = answerText(s)!;
    expect(sentences(s)).toHaveLength(4);
    expect(text).toBe(
      'Pendant mon temps libre, je joue au foot avec mes amis. ' +
        'J’adore ça parce que c’est amusant et que ça me détend. ' +
        'Par exemple, après un match, je dors beaucoup mieux. ' +
        `${rightCard(q, 'connective').fr} le week-end dernier, nous avons gagné un match important.`,
    );
  });

  it.each(PROMPTS.flatMap(p => (['past', 'future'] as const).map(f => [p.id, f] as const)))('%s (%s) reads as clean text', (id, frame) => {
    const text = answerText(buildClean(question(id, frame)))!;
    expect(text).not.toMatch(/\s{2,}|\.\.|,,|\s[,.]|[,.]\./);
    expect(text).toMatch(/\.$/);
    // every sentence starts with a capital
    for (const sentence of text.split(/(?<=\.)\s+/)) expect(sentence, sentence).toMatch(/^\p{Lu}/u);
    // the time frame comes after its linking word in lower case
    const link = rightCard(question(id, frame), 'connective').fr;
    expect(text).toContain(`${link} ${text.split(`${link} `)[1]}`);
    expect(text.split(`${link} `)[1]).toMatch(/^\p{Ll}/u);
  });

  it('finds the words that carry each part, and bolds them once each', () => {
    const s = buildClean(question('ab-school-2', 'future'));
    for (const sentence of sentences(s)!) {
      const pieces = splitBySignals(sentence.text, sentence.signals);
      expect(pieces.map(p => p.text).join('')).toBe(sentence.text);
      expect(pieces.filter(p => p.signal).length).toBe(sentence.signals.length);
    }
    expect(structuresIn(s).map(x => x.slot)).toEqual([...SPEAK_ORDER]);
    expect(structuresIn(s).every(x => x.signal)).toBe(true);
  });

  it('splits around signals without overlapping or losing text', () => {
    expect(splitBySignals('J’adore ça parce que c’est bien.', ['J’adore', 'parce que']).map(p => [p.text, p.signal])).toEqual([
      ['J’adore', true], [' ça ', false], ['parce que', true], [' c’est bien.', false],
    ]);
    expect(splitBySignals('abc', ['xyz'])).toEqual([{ text: 'abc', signal: false }]);
    expect(splitBySignals('abcdef', ['abcd', 'cdef'])).toEqual([{ text: 'abcd', signal: true }, { text: 'ef', signal: false }]);
  });

  it('shows the plain answer growing into the built one', () => {
    const s = buildClean(question('ab-free-1', 'past'));
    const { plain, built } = comparison(s);
    expect(plain).toEqual({ words: 11, sentences: 1, frames: ['present'], parts: 0 });
    expect(built.parts).toBe(5);
    expect(built.sentences).toBe(4);
    expect(built.frames).toEqual(['present', 'past']);
    expect(built.words).toBeGreaterThan(plain.words * 3);
    expect(comparison(buildClean(question('ab-free-1', 'future'))).built.frames).toEqual(['present', 'future']);
  });

  it('lists what to say, in the order said', () => {
    const q = question();
    const parts = spokenParts(buildClean(q));
    expect(parts.map(p => p.slot)).toEqual([...SPEAK_ORDER]);
    expect(parts[3].text).toBe(rightCard(q, 'connective').fr);
  });
});

describe('practising one part', () => {
  it('maps every practice to the parts the learner builds', () => {
    expect(PRACTICES.map(p => p.id)).toEqual(['whole', 'opinion-reason', 'examples', 'time-frames', 'linking']);
    expect(practiceFill('whole')).toEqual([...BUILD_ORDER]);
    expect(practiceFill('linking')).toEqual(['connective']);
    expect(roundLength('whole')).toBe(5);
    expect(roundLength('linking')).toBe(8);
  });

  it('gives the other parts, built, and leaves only the chosen one to pick', () => {
    const q = question('ab-town-1', 'future', practiceFill('linking'));
    expect(q.given).toEqual(['opinion', 'reason', 'example', 'timeFrame']);
    const s = start(q);
    expect(activeSlot(s)).toBe('connective');
    expect(Object.keys(s.placed).sort()).toEqual(['example', 'opinion', 'reason', 'timeFrame']);
    expect(playedSlots(q)).toEqual(['connective']);
    const done = pick(s, rightCard(q, 'connective').id).state;
    expect(isBuilt(done)).toBe(true);
    expect(answerText(done)).toBeTruthy();
  });

  it('counts a given part in the answer but never as a miss', () => {
    const q = question('ab-town-1', 'past', practiceFill('examples'));
    const done = pick(start(q), rightCard(q, 'example').id).state;
    expect(comparison(done).built.parts).toBe(5);
    expect(missedSlots(done)).toEqual([]);
    expect(playedSlots(q)).toEqual(['example']);
  });
});

describe('a round', () => {
  const setup = { level: 'A2', practice: 'whole', english: true } as const;

  it('is five different prompts from the chosen level, one topic each where it can', () => {
    const round = createRound(setup, seededRandom(4));
    expect(round).toHaveLength(5);
    expect(new Set(round.map(q => q.promptId)).size).toBe(5);
    expect(new Set(round.map(q => q.topic)).size).toBe(5);
    for (const q of round) expect(q.level).toBe('A2');
    const b1 = createRound({ ...setup, level: 'B1' }, seededRandom(4));
    for (const q of b1) expect(q.level).toBe('B1');
  });

  it('is eight short ones when one part is practised', () => {
    expect(createRound({ ...setup, practice: 'examples' }, seededRandom(4))).toHaveLength(8);
  });

  it('leaves out what was seen lately while there is something else', () => {
    const lately = promptsAt('A2').slice(0, 8).map(p => p.id);
    for (let seed = 1; seed <= 20; seed++) {
      const round = createRound(setup, seededRandom(seed), lately);
      expect(round.filter(q => lately.includes(q.promptId))).toEqual([]);
    }
  });

  it('still fills a round when nearly everything was seen lately', () => {
    const all = PROMPTS.map(p => p.id);
    expect(createRound(setup, seededRandom(1), all)).toHaveLength(5);
  });

  it('never sends the same time frame three times running, and uses both', () => {
    const frames = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const round = createRound({ ...setup, practice: 'linking' }, seededRandom(seed));
      round.forEach((q, i) => {
        frames.add(q.frame);
        if (i >= 2) expect(new Set([q.frame, round[i - 1].frame, round[i - 2].frame]).size).toBeGreaterThan(1);
      });
    }
    expect(frames).toEqual(new Set(['past', 'future']));
  });

  it('is the same round for the same seed', () => {
    expect(createRound(setup, seededRandom(8), ['ab-free-1'])).toEqual(createRound(setup, seededRandom(8), ['ab-free-1']));
  });
});
