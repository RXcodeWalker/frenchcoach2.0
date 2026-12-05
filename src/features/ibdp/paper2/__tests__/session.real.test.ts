import { describe, expect, it } from 'vitest';
import { listeningSetsFor } from '../../../../data/ibdp/listeningSets';
import type { ListeningItem } from '../../../../data/ibdp/listeningTypes';
import { checkText } from '../checker';
import { checkSetAnswers, type Answers, type ItemAnswer } from '../session';

// No mocks: the screen's grading must be `checkText`'s grading (its lexicon refuses a slip that is another real word of the text).
const key = (item: ListeningItem): ItemAnswer => {
  switch (item.kind) {
    case 'short-answer':
    case 'gap-fill':
      return item.appModel;
    case 'multiple-choice-abc':
      return item.answer;
    case 'who-says-what':
      return item.answer;
    case 'choose-n-true':
      return item.answer;
  }
};
/** A slip on every free-text answer (last letter dropped) and a wrong pick elsewhere. */
const slip = (item: ListeningItem): ItemAnswer => {
  const k = key(item);
  if (typeof k === 'string' && (item.kind === 'short-answer' || item.kind === 'gap-fill')) return k.slice(0, -1);
  if (item.kind === 'multiple-choice-abc') return (item.answer + 1) % 3;
  return k;
};

describe('the screen grades through the same path as checkText', () => {
  it.each(['SL', 'HL'] as const)('every %s set: same marks, max and reason per item, for keys and for slips', (level) => {
    for (const set of listeningSetsFor(level)) {
      for (const pick of [key, slip]) {
        const answers: Answers = Object.fromEntries(set.texts.flatMap((t) => t.items.map((i) => [i.id, pick(i)])));
        const out = checkSetAnswers(set.texts, answers);
        out.texts.forEach(({ text, outcomes }) => {
          const expected = checkText(text, answers);
          expect(outcomes.map((o) => [o.item.id, o.marks, o.max, o.reason])).toEqual(expected.items.map((c) => [c.itemId, c.marks, c.max, c.reason]));
        });
      }
    }
  });
});
