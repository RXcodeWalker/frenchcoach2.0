import { describe, expect, it } from 'vitest';
import { NOUNS, TWINS, ruleOf } from '../../../data/genderDetective';
import { breaksRule } from '../../../domain/gender/rules';
import {
  BLITZ_MS, MAX_STRIKES, STEADY_SIZE, answer, canPlay, createGame, crossedOut, currentQuestion, drawQuestion, hintAvailable, hintFor, isCorrect,
  next, outcomeOf, poolSize, seededRandom, settleSetup, slipIdOf, summarise, takeHint, tick, twinSlipId,
  type Context, type GameState, type Question, type Setup,
} from '../engine';

const ctx = (slips: string[] = [], recent: string[] = []): Context => ({ slips: new Set(slips), recent: new Set(recent) });
const setup = (over: Partial<Setup> = {}): Setup => ({ mode: 'call', level: 'A2', pace: 'steady', focus: 'any', ruleId: null, ...over });
const rightChoice = (q: Question): string => (q.kind === 'call' ? q.noun.gender : q.kind === 'breaker' ? q.odd : q.gender);
const wrongChoice = (q: Question): string => (q.kind === 'call' ? (q.noun.gender === 'm' ? 'f' : 'm') : q.kind === 'breaker' ? q.options.find(o => o.id !== q.odd)!.id : q.gender === 'm' ? 'f' : 'm');

function play(g: GameState, choose: (q: Question, i: number) => string, rng = seededRandom(5)): GameState {
  let i = 0;
  while (g.phase !== 'over') {
    const q = currentQuestion(g)!;
    g = answer(g, choose(q, i++), rng);
    if (g.phase === 'feedback') g = next(g, rng);
  }
  return g;
}

describe('building a round', () => {
  it('is repeatable for a seed and different across seeds', () => {
    const ids = (seed: number) => createGame(setup(), ctx(), seededRandom(seed)).questions.map(q => q.id);
    expect(ids(7)).toEqual(ids(7));
    expect(ids(7)).not.toEqual(ids(8));
  });

  it('deals ten different words in a steady call round', () => {
    const g = createGame(setup(), ctx(), seededRandom(1));
    expect(g.questions).toHaveLength(STEADY_SIZE);
    expect(new Set(g.questions.map(q => q.id)).size).toBe(STEADY_SIZE);
  });

  it('never goes above the chosen level', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const g = createGame(setup({ level: 'A1' }), ctx(), seededRandom(seed));
      for (const q of g.questions) expect(q.kind === 'call' && q.noun.level).toBe('A1');
    }
  });

  it('spreads a round over rules instead of repeating one', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const g = createGame(setup({ level: 'B1' }), ctx(), seededRandom(seed));
      const counts = new Map<string, number>();
      for (const q of g.questions) {
        const id = q.kind === 'call' ? ruleOf(q.noun)?.id ?? 'none' : '';
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
      expect(Math.max(...counts.values()), `seed ${seed}`).toBeLessThanOrEqual(5);
    }
  });

  it('brings exceptions up more often than their share of the bank', () => {
    let exceptions = 0;
    let total = 0;
    for (let seed = 1; seed <= 200; seed++) {
      for (const q of createGame(setup({ level: 'B1' }), ctx(), seededRandom(seed)).questions) {
        total++;
        if (q.kind === 'call' && breaksRule(q.noun)) exceptions++;
      }
    }
    const share = NOUNS.filter(breaksRule).length / NOUNS.length;
    expect(exceptions / total).toBeGreaterThan(share * 1.4);
  });

  it('drills only exceptions, only one rule, or only slips when asked', () => {
    const only = createGame(setup({ focus: 'exceptions', level: 'B1' }), ctx(), seededRandom(2));
    for (const q of only.questions) expect(q.kind === 'call' && breaksRule(q.noun)).toBe(true);

    const rule = createGame(setup({ focus: 'rule', ruleId: 'age' }), ctx(), seededRandom(2));
    expect(rule.questions.length).toBeGreaterThanOrEqual(4);
    for (const q of rule.questions) expect(q.kind === 'call' && ruleOf(q.noun)?.id).toBe('age');

    const slips = ['voyage', 'main', 'fin', 'chanson', 'musee'];
    const mine = createGame(setup({ focus: 'slips' }), ctx(slips), seededRandom(2));
    expect(mine.questions.map(q => q.id).sort()).toEqual([...slips].sort());
  });

  it('asks about recent words less', () => {
    const recent = NOUNS.filter(n => n.level === 'A1').slice(0, 40).map(n => n.id);
    let seen = 0;
    let all = 0;
    for (let seed = 1; seed <= 100; seed++) {
      for (const q of createGame(setup({ level: 'A1' }), ctx([], recent), seededRandom(seed)).questions) {
        all++;
        if (recent.includes(q.id)) seen++;
      }
    }
    const baseShare = recent.length / NOUNS.filter(n => n.level === 'A1').length;
    expect(seen / all).toBeLessThan(baseShare * 0.6);
  });
});

describe('rule-breakers', () => {
  const g = createGame(setup({ mode: 'breaker', level: 'B1' }), ctx(), seededRandom(3));

  it('stands three words that follow a rule beside the one that breaks it', () => {
    expect(g.questions.length).toBeGreaterThan(0);
    for (const q of g.questions) {
      if (q.kind !== 'breaker') throw new Error('expected a breaker');
      expect(q.options).toHaveLength(4);
      for (const o of q.options) expect(ruleOf(o)?.id).toBe(q.rule.id);
      expect(q.options.filter(o => breaksRule(o))).toHaveLength(1);
      expect(q.options.find(o => breaksRule(o))!.id).toBe(q.odd);
      expect(new Set(q.options.map(o => o.id)).size).toBe(4);
    }
  });

  it('crosses out two followers and never the odd one', () => {
    for (const q of g.questions) {
      const out = crossedOut(q);
      expect(out).toHaveLength(2);
      expect(out).not.toContain((q as { odd: string }).odd);
    }
  });

  it('marks a pick right only when it is the exception', () => {
    const q = g.questions[0];
    expect(isCorrect(q, rightChoice(q))).toBe(true);
    expect(isCorrect(q, wrongChoice(q))).toBe(false);
  });

  it('has no exception drill, since every question is one', () => {
    expect(settleSetup(setup({ mode: 'breaker', focus: 'exceptions' }), ctx()).focus).toBe('any');
  });
});

describe('twin words', () => {
  it('asks each spelling in both genders', () => {
    expect(poolSize(setup({ mode: 'twins', level: 'B1' }), ctx())).toBe(TWINS.length * 2);
    const g = createGame(setup({ mode: 'twins' }), ctx(), seededRandom(4));
    expect(g.questions.every(q => q.kind === 'twin')).toBe(true);
  });

  it('keys slips apart from noun ids', () => {
    const q = createGame(setup({ mode: 'twins' }), ctx(), seededRandom(4)).questions[0];
    expect(slipIdOf(q)).toMatch(/^twin:/);
    const t = TWINS[0];
    expect(twinSlipId(t, 'f')).toBe(`twin:${t.id}:f`);
  });
});

describe('scoring', () => {
  it('pays 10, then 12, 14 for a run, +5 for catching an exception', () => {
    const rng = seededRandom(9);
    let g = createGame(setup({ focus: 'exceptions', level: 'B1' }), ctx(), rng);
    g = answer(g, rightChoice(currentQuestion(g)!), rng);
    expect(g.score).toBe(10 + 5);
    g = next(g, rng);
    g = answer(g, rightChoice(currentQuestion(g)!), rng);
    expect(g.score).toBe(15 + 12 + 5);
    expect(g.streak).toBe(2);
  });

  it('a miss pays nothing and ends the run', () => {
    const rng = seededRandom(9);
    let g = createGame(setup(), ctx(), rng);
    g = answer(g, wrongChoice(currentQuestion(g)!), rng);
    expect(g.score).toBe(0);
    expect(g.streak).toBe(0);
    expect(g.phase).toBe('feedback');
  });

  it('a hinted right answer pays 5, keeps the run, and is not counted as unaided', () => {
    const rng = seededRandom(9);
    let g = createGame(setup({ mode: 'breaker' }), ctx(), rng);
    expect(hintAvailable(g)).toBe(true);
    g = takeHint(g);
    expect(hintAvailable(g)).toBe(false);
    g = answer(g, rightChoice(currentQuestion(g)!), rng);
    expect(g.score).toBe(5);
    expect(outcomeOf(g.attempts[0])).toBe('assisted');
    expect(summarise(g).unaided).toBe(0);
  });

  it('gives hints only where they help and never in a blitz', () => {
    const noun = NOUNS.find(n => n.rule === 'none')!;
    const free = hintFor({ kind: 'call', id: noun.id, noun });
    expect(free?.free).toBe(true);
    const age = NOUNS.find(n => n.fr === 'voyage')!;
    const paid = hintFor({ kind: 'call', id: age.id, noun: age });
    expect(paid?.free).toBe(false);
    expect(paid?.text).toContain('-age');
    expect(paid?.text).not.toMatch(/masculine|feminine/i);
    const blitz = createGame(setup({ pace: 'blitz' }), ctx(), seededRandom(1));
    expect(hintAvailable(blitz)).toBe(false);
    expect(takeHint(blitz)).toBe(blitz);
  });

  it('a hint for an exception warns that the rule has exceptions', () => {
    const main = NOUNS.find(n => n.fr === 'main')!;
    expect(hintFor({ kind: 'call', id: main.id, noun: main })?.text).toMatch(/exceptions/);
  });

  it('three stars for a clean steady round, none for all wrong', () => {
    const clean = play(createGame(setup(), ctx(), seededRandom(1)), rightChoice);
    expect(clean.phase).toBe('over');
    expect(clean.endedBy).toBe('finished');
    expect(summarise(clean)).toMatchObject({ stars: 3, answered: STEADY_SIZE, right: STEADY_SIZE, accuracy: 1 });
    const bad = play(createGame(setup(), ctx(), seededRandom(1)), wrongChoice);
    expect(summarise(bad)).toMatchObject({ stars: 0, score: 0, misses: expect.any(Array) });
    expect(summarise(bad).misses).toHaveLength(STEADY_SIZE);
  });

  it('counts exceptions seen and caught', () => {
    const g = play(createGame(setup({ focus: 'exceptions', level: 'B1' }), ctx(), seededRandom(1)), (q, i) => (i % 2 === 0 ? rightChoice(q) : wrongChoice(q)));
    const s = summarise(g);
    expect(s.exceptionsSeen).toBe(s.answered);
    expect(s.caught).toBe(Math.ceil(s.answered / 2));
  });
});

describe('the beat-the-clock round', () => {
  it('runs sixty seconds and never runs out of words', () => {
    let g = createGame(setup({ pace: 'blitz' }), ctx(), seededRandom(1));
    expect(g.remainingMs).toBe(BLITZ_MS);
    const rng = seededRandom(2);
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      seen.add(currentQuestion(g)!.id);
      g = answer(g, rightChoice(currentQuestion(g)!), rng);
      expect(g.phase).toBe('answering');
    }
    expect(seen.size).toBeGreaterThan(100);
    expect(g.flash?.correct).toBe(true);
  });

  it('keeps the clock still while a wrong answer is being read', () => {
    const rng = seededRandom(1);
    let g = createGame(setup({ pace: 'blitz' }), ctx(), rng);
    g = tick(g, 5_000);
    expect(g.remainingMs).toBe(55_000);
    g = answer(g, wrongChoice(currentQuestion(g)!), rng);
    expect(g.phase).toBe('feedback');
    expect(tick(g, 20_000).remainingMs).toBe(55_000);
    g = next(g, rng);
    expect(g.phase).toBe('answering');
  });

  it('ends when the clock does', () => {
    let g = createGame(setup({ pace: 'blitz' }), ctx(), seededRandom(1));
    g = tick(g, 59_000);
    expect(g.phase).toBe('answering');
    g = tick(g, 1_500);
    expect(g).toMatchObject({ phase: 'over', endedBy: 'clock', remainingMs: 0 });
  });

  it('ends on the third strike, after the learner has seen the answer', () => {
    const rng = seededRandom(1);
    let g = createGame(setup({ pace: 'blitz' }), ctx(), rng);
    for (let i = 0; i < MAX_STRIKES; i++) {
      expect(g.phase).toBe('answering');
      g = answer(g, wrongChoice(currentQuestion(g)!), rng);
      expect(g.phase).toBe('feedback');
      g = next(g, rng);
    }
    expect(g).toMatchObject({ phase: 'over', endedBy: 'strikes', strikes: 3 });
  });

  it('stars follow how many were right', () => {
    const rng = seededRandom(3);
    let g = createGame(setup({ pace: 'blitz' }), ctx(), rng);
    for (let i = 0; i < 14; i++) g = answer(g, rightChoice(currentQuestion(g)!), rng);
    expect(summarise(g).stars).toBe(2);
  });
});

describe('the setup', () => {
  it('falls back to "anything" when a focus has too little to ask', () => {
    expect(canPlay(setup({ focus: 'slips' }), ctx(['voyage']))).toBe(false);
    expect(settleSetup(setup({ focus: 'slips' }), ctx(['voyage'])).focus).toBe('any');
    expect(settleSetup(setup({ focus: 'rule', ruleId: 'nope' }), ctx()).focus).toBe('any');
    expect(settleSetup(setup({ focus: 'rule', ruleId: 'age' }), ctx()).focus).toBe('rule');
    expect(settleSetup(setup({ mode: 'twins', focus: 'exceptions' }), ctx()).focus).toBe('any');
    expect(settleSetup(setup({ focus: 'any', ruleId: 'age' }), ctx()).ruleId).toBeNull();
  });

  it('every level and mode has enough to play', () => {
    for (const mode of ['call', 'breaker', 'twins'] as const) {
      for (const level of ['A1', 'A2', 'B1'] as const) {
        expect(canPlay(setup({ mode, level }), ctx()), `${mode} ${level}`).toBe(true);
      }
    }
  });

  it('can draw a question for any rule drill', () => {
    const rng = seededRandom(1);
    for (const n of NOUNS) {
      const rule = ruleOf(n);
      if (!rule) continue;
      const s = setup({ focus: 'rule', ruleId: rule.id });
      if (canPlay(s, ctx())) expect(drawQuestion(s, ctx(), [], rng)).not.toBeNull();
    }
  });
});
