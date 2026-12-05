import { describe, expect, it, vi } from 'vitest';
import type { ChooseTrueItem, GapFillItem, ListeningItem, MultipleChoiceItem, ShortAnswerItem, WhoSaysWhatItem } from '../../../../data/ibdp/listeningTypes';

// The real checker has its own tests; here only how the screen's answers reach it and come back.
const checkItem = vi.fn((item: ListeningItem, response: unknown, ...rest: unknown[]) => {
  void rest;
  let ok = false;
  if (item.kind === 'short-answer' || item.kind === 'gap-fill') ok = response === item.appModel;
  else if (item.kind === 'choose-n-true') ok = Array.isArray(response) && response.length > 0;
  else ok = response === item.answer;
  const marks = ok ? item.marks : 0;
  return { itemId: item.id, marks, max: item.marks, verdict: ok ? 'right' : 'wrong', reason: ok ? 'accepted' : response === '' || response === null ? 'blank' : 'no_match', model: '' };
});
vi.mock('../checker', () => ({ buildLexicon: () => new Set<string>(), checkItem: (i: ListeningItem, r: unknown, s?: unknown) => checkItem(i, r, s) }));

import { FIXTURE_SET } from './fixtures';
import { answerText, checkOne, checkSetAnswers, emptyAnswer, answerLines, modelText, pickCap, reasonText } from '../session';

const text = FIXTURE_SET.texts[0];
const [short, who, mc, choose, gap] = text.items as [ShortAnswerItem, WhoSaysWhatItem, MultipleChoiceItem, ChooseTrueItem, GapFillItem];

describe('checkSetAnswers', () => {
  it('sums the marks over every item of the set, blanks included', () => {
    const a = FIXTURE_SET.texts[0];
    const answers = { [a.items[0].id]: 'le train', [a.items[1].id]: 's2' };
    const out = checkSetAnswers(FIXTURE_SET.texts, answers);
    expect(out.max).toBe(18); // (1+1+1+2+1) × 3
    expect(out.marks).toBe(2);
    expect(out.texts).toHaveLength(3);
    expect(out.texts[0].outcomes[2]).toMatchObject({ verdict: 'wrong', reason: 'blank', marks: 0 });
  });

  it('hands the text\'s speakers to the checker', () => {
    checkSetAnswers(FIXTURE_SET.texts, {});
    expect(checkItem).toHaveBeenCalledWith(expect.objectContaining({ id: 'l2-sl-9-a-q02' }), null, text.speakers);
  });

  it('gives each kind its own blank', () => {
    expect([short, who, mc, choose, gap].map(emptyAnswer)).toEqual(['', null, null, [], '']);
  });

  it('counts at most `marks` picks of a choose-n-true', () => {
    checkOne(choose, [0, 1, 2, 3, 4]);
    expect(checkItem).toHaveBeenLastCalledWith(choose, [0, 1], []);
    expect(pickCap(choose)).toBe(2);
    expect(pickCap(short)).toBe(0);
  });
});

describe('words for the results', () => {
  it('shows the learner\'s answer and the model answer per kind', () => {
    expect(answerText(short, text, '  le métro ')).toBe('le métro');
    expect(answerText(short, text, '')).toBe('No answer');
    expect(modelText(short, text)).toBe('le train');
    expect(answerText(who, text, 's1')).toBe('Personne 1');
    expect(answerText(who, text, 'both')).toBe('les deux');
    expect(modelText(who, text)).toBe('Personne 2');
    expect(answerText(mc, text, 0)).toBe('A. sept heures.');
    expect(answerText(mc, text, null)).toBe('No answer');
    expect(modelText(mc, text)).toBe('B. huit heures.');
    expect(answerText(choose, text, [1, 4])).toBe('2, 5');
    expect(answerText(choose, text, [])).toBe('No statements chosen');
    expect(modelText(choose, text)).toBe('1, 4');
    expect(modelText(gap, text)).toBe('train');
  });

  it('has plain English for every reason code', () => {
    for (const code of ['accepted', 'spelling_accepted', 'incomplete', 'shifts_meaning', 'too_long', 'not_french', 'no_match', 'blank', 'grammar_gap']) {
      expect(reasonText(code)).toMatch(/\w+ \w+/);
    }
    expect(reasonText('accepted')).not.toBe(reasonText('no_match'));
  });
});

describe('answerLines', () => {
  it('returns the item\'s own appLines, for every kind', () => {
    expect(answerLines(text, short)).toEqual([0]);
    expect(answerLines(text, who)).toEqual([0]);
    expect(answerLines(text, choose)).toEqual([0, 1]);
  });
  it('drops indexes the text does not have', () => {
    expect(answerLines(text, { ...short, appLines: [1, 7, -1] })).toEqual([1]);
  });
});
