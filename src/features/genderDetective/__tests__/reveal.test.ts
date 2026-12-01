import { describe, expect, it } from 'vitest';
import { NOUNS, TWINS } from '../../../data/genderDetective';
import { answer, createGame, currentQuestion, seededRandom, type Attempt, type Question, type Setup } from '../engine';
import { breakerPrompt, revealFor, splitEnding } from '../reveal';
import { RANKS, crackedRuleIds, rankFor, RULE_COUNT } from '../progress';

const attemptFor = (question: Question, correct = true): Attempt => ({ question, choice: 'm', correct, hinted: false, points: 10, caught: false });
const call = (fr: string): Question => {
  const noun = NOUNS.find(n => n.fr === fr)!;
  return { kind: 'call', id: noun.id, noun };
};

describe('what the learner is told', () => {
  it('a word that follows its rule', () => {
    const r = revealFor(attemptFor(call('voyage')));
    expect(r.phrase).toBe('un voyage');
    expect(r.ruleLine).toMatch(/^Ends in -age: masculine\./);
    expect(r.exception).toBe(false);
    expect(r.ending).toBe('age');
  });

  it('a word that breaks it says so, and what it is', () => {
    const r = revealFor(attemptFor(call('main'), false));
    expect(r.phrase).toBe('une main');
    expect(r.exception).toBe(true);
    expect(r.ruleLine).toMatch(/^Exception! Ends in -ain, which is usually masculine, but main is feminine\./);
  });

  it('a country is said with its preposition', () => {
    expect(revealFor(attemptFor(call('Japon'))).phrase).toBe('au Japon');
    expect(revealFor(attemptFor(call('Italie'))).phrase).toBe('en Italie');
    expect(revealFor(attemptFor(call('Mexique'))).ruleLine).toMatch(/^Exception!/);
  });

  it('a word with no rule, and a mixed ending, are honest about it', () => {
    expect(revealFor(attemptFor(call('lit'))).ruleLine).toMatch(/No rule decides/);
    expect(revealFor(attemptFor(call('acteur'))).ruleLine).toMatch(/does not decide/);
  });

  it('a rule-breaker names the exception and lists the followers', () => {
    const rng = seededRandom(3);
    let g = createGame({ mode: 'breaker', level: 'A2', pace: 'steady', focus: 'any', ruleId: null } as Setup, { slips: new Set(), recent: new Set() }, rng);
    const q = currentQuestion(g)!;
    g = answer(g, q.kind === 'breaker' ? q.odd : '', rng);
    const r = revealFor(g.attempts[0]);
    expect(r.correct).toBe(true);
    expect(r.exception).toBe(true);
    expect(r.followers).toHaveLength(3);
    expect(r.answerLine).toMatch(/is the exception/);
  });

  it('twins give both meanings', () => {
    const twin = TWINS.find(t => t.fr === 'tour')!;
    const r = revealFor(attemptFor({ kind: 'twin', id: 'x', twin, gender: 'f' }));
    expect(r.phrase).toBe('une tour');
    expect(r.answerLine).toBe('feminine: tower');
    expect(r.ruleLine).toContain('Masculine: tour, turn, trick.');
  });
});

describe('helpers', () => {
  it('a breaker prompt never names the exception or the exception gender wrongly', () => {
    expect(breakerPrompt({ id: 'age', label: '-age', kind: 'ending', endings: ['age'], gender: 'm', strength: 'good', tip: 'x', level: 'A1' }))
      .toEqual({ headline: 'All four end in -age.', question: 'You would expect masculine. Which one is the odd one out?' });
  });

  it('splits an ending off a word', () => {
    expect(splitEnding('voyage', 'age')).toEqual({ stem: 'voy', ending: 'age' });
    expect(splitEnding('voyage', 'ion')).toEqual({ stem: 'voyage', ending: '' });
    expect(splitEnding('Mexique')).toEqual({ stem: 'Mexique', ending: '' });
  });
});

describe('the case file', () => {
  it('ranks climb with the rules cracked', () => {
    expect(rankFor(0)).toMatchObject({ name: 'Rookie', next: { name: 'Constable', needs: 4 } });
    expect(rankFor(12).name).toBe('Detective');
    expect(rankFor(RULE_COUNT).next).toBeNull();
    expect(RANKS[RANKS.length - 1].from).toBeLessThanOrEqual(RULE_COUNT);
  });

  it('counts a rule cracked once most of its last answers were clean', () => {
    expect(crackedRuleIds({ age: '11111', ment: '1111', eau: '10101' })).toEqual(['age']);
  });
});
