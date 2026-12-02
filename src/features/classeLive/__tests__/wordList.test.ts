import { describe, expect, it } from 'vitest';
import { buildWordListQuestions, parseWordList, pickQuestions } from '../wordList';
import { deckProblems } from '../validate';
import type { ChoiceQuestion } from '../types';

const LIST = `la plage = the beach
le billet - the ticket
une valise;a suitcase
la gare\tthe station
1. le train = the train
• un avion = a plane
no separator here
la plage = the beach (again)`;

describe('parseWordList', () => {
  it('reads =, dash, semicolon, tab and list markers; skips what it cannot split; drops duplicate French', () => {
    const { pairs, skipped } = parseWordList(LIST);
    expect(pairs.map((p) => p.french)).toEqual(['la plage', 'le billet', 'une valise', 'la gare', 'le train', 'un avion']);
    expect(pairs[1].english).toBe('the ticket');
    expect(skipped).toEqual(['no separator here']);
  });

  it('flips sides when English is on the left', () => {
    const { pairs } = parseWordList('the beach = la plage', false);
    expect(pairs[0]).toEqual({ french: 'la plage', english: 'the beach' });
  });

  it('keeps a hyphenated French word whole', () => {
    const { pairs } = parseWordList('le week-end = the weekend');
    expect(pairs[0]).toEqual({ french: 'le week-end', english: 'the weekend' });
  });
});

describe('buildWordListQuestions', () => {
  const { pairs } = parseWordList(LIST);

  it('builds a valid game in every mode', () => {
    for (const mode of ['mix', 'tap-fr-en', 'tap-en-fr', 'say'] as const) {
      const qs = buildWordListQuestions(pairs, mode);
      expect(qs).toHaveLength(pairs.length);
      expect(deckProblems(qs)).toEqual([]);
    }
  });

  it('puts the right answer among up to four distinct choices', () => {
    const qs = buildWordListQuestions(pairs, 'tap-fr-en') as ChoiceQuestion[];
    for (const [i, q] of qs.entries()) {
      expect(q.choices[q.answer]).toBe(pairs[i].english);
      expect(new Set(q.choices).size).toBe(q.choices.length);
      expect(q.choices.length).toBe(4);
    }
  });

  it('is deterministic for the same list', () => {
    expect(buildWordListQuestions(pairs, 'mix')).toEqual(buildWordListQuestions(pairs, 'mix'));
  });

  it('mixes tap and say questions', () => {
    const kinds = buildWordListQuestions(pairs, 'mix').map((q) => q.kind);
    expect(kinds).toContain('say');
    expect(kinds).toContain('choice');
  });

  it('a one-word list becomes a say-it question', () => {
    expect(buildWordListQuestions([{ french: 'le chat', english: 'the cat' }], 'tap-fr-en')[0].kind).toBe('say');
  });
});

describe('pickQuestions', () => {
  const qs = buildWordListQuestions(parseWordList(LIST).pairs, 'say');
  it('takes the first n in order without shuffle', () => {
    expect(pickQuestions(qs, 2, false)).toEqual(qs.slice(0, 2));
  });
  it('a shuffle keeps every question once', () => {
    const picked = pickQuestions(qs, null, true, 42);
    expect(picked).toHaveLength(qs.length);
    expect(new Set(picked.map((q) => q.prompt))).toEqual(new Set(qs.map((q) => q.prompt)));
  });
});
