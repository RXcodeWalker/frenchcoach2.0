import { describe, expect, it } from 'vitest';
import {
  advance, answerChoice, answerSpoken, answerTyped, currentAnswer, hintFor, POINTS, skip, startRun, summarise, takeHint, MIN_ANSWERS, type Run,
} from '../game';
import type { Question, Setup } from '../drill';

const setup: Setup = { mode: 'type', level: 'A2', forms: ['present', 'passe-compose'], pool: 'all', focus: 'any' };
const q = (inf: string, form: Question['form'], subject: Question['subject'], extra: Partial<Question> = {}): Question => ({ inf, form, subject, mode: 'type', ...extra });

/** Plays a list of typed answers against fixed questions. */
function play(steps: [Question, string][]): Run {
  let run = startRun(setup, steps[0][0]);
  steps.forEach(([question, typed], i) => {
    if (i > 0) run = advance(run, question);
    run = answerTyped(run, typed);
  });
  return run;
}

describe('points and streaks', () => {
  it('a right answer is 10; a clean run in a row adds a bonus up to 5', () => {
    const run = play([
      [q('parler', 'present', 'je'), 'parle'],
      [q('manger', 'present', 'tu'), 'manges'],
      [q('finir', 'present', 'il'), 'finit'],
    ]);
    expect(run.attempts.map(a => a.points)).toEqual([10, 11, 12]);
    expect(run.streak).toBe(3);
    expect(run.score).toBe(33);
  });

  it('the bonus stops at 5', () => {
    const steps: [Question, string][] = [];
    for (let i = 0; i < 9; i++) steps.push([q('parler', 'present', 'je'), 'parle']);
    const run = play(steps);
    expect(run.attempts.map(a => a.points)).toEqual([10, 11, 12, 13, 14, 15, 15, 15, 15]);
  });

  it('a missing accent is half, keeps the streak, and extends nothing', () => {
    const run = play([
      [q('parler', 'present', 'je'), 'parle'],
      [q('manger', 'passe-compose', 'je'), 'ai mange'],
      [q('finir', 'present', 'il'), 'finit'],
    ]);
    expect(run.attempts.map(a => [a.outcome, a.points])).toEqual([['correct', 10], ['accent', POINTS.accent], ['correct', 11]]);
    expect(run.streak).toBe(2);
  });

  it('a slip ends the streak and scores nothing', () => {
    const run = play([
      [q('parler', 'present', 'je'), 'parle'],
      [q('manger', 'present', 'tu'), 'mange'],
    ]);
    expect(run.attempts[1]).toMatchObject({ outcome: 'wrong', points: 0 });
    expect(run.streak).toBe(0);
    expect(run.bestStreak).toBe(1);
  });

  it('a hint halves the points and does not extend the streak', () => {
    let run = startRun(setup, q('parler', 'present', 'je'));
    run = takeHint(run);
    run = answerTyped(run, 'parle');
    expect(run.attempts[0]).toMatchObject({ outcome: 'correct', hinted: true, points: POINTS.hintedCorrect });
    expect(run.streak).toBe(0);
    run = advance(run, q('manger', 'present', 'tu'));
    expect(run.hinted).toBe(false);
  });

  it('skipping is a miss that shows the answer', () => {
    const run = skip(startRun(setup, q('parler', 'present', 'je')));
    expect(run.attempts[0]).toMatchObject({ outcome: 'skipped', points: 0, expected: 'parle' });
  });

  it('ignores a second answer to the same question', () => {
    let run = startRun(setup, q('parler', 'present', 'je'));
    run = answerTyped(run, 'parle');
    expect(answerTyped(run, 'parle').attempts).toHaveLength(1);
  });
});

describe('the other ways of answering', () => {
  it('a spoken answer is right by spelling or by sound, and wrong otherwise', () => {
    let run = startRun(setup, q('manger', 'present', 'tu', { mode: 'say' }));
    expect(answerSpoken(run, 'tu manges').attempts[0]).toMatchObject({ outcome: 'correct', bySound: false });
    expect(answerSpoken(run, 'il mange').attempts[0]).toMatchObject({ outcome: 'correct', bySound: true });
    run = answerSpoken(run, 'nous mangeons');
    expect(run.attempts[0].outcome).toBe('wrong');
    expect(run.attempts[0].diagnoses[0]).toMatchObject({ kind: 'other-form' });
  });

  it('a choice is right or wrong', () => {
    const hear = q('finir', 'present', 'nous', {
      mode: 'hear-spell',
      options: [{ id: 'nous finissons', label: 'nous finissons' }, { id: 'nous finirons', label: 'nous finirons' }],
      correctId: 'nous finissons',
    });
    expect(answerChoice(startRun(setup, hear), 'nous finissons').attempts[0].outcome).toBe('correct');
    const wrong = answerChoice(startRun(setup, hear), 'nous finirons');
    expect(wrong.attempts[0]).toMatchObject({ outcome: 'wrong', expected: 'nous finissons', given: 'nous finirons' });
  });
});

describe('hints', () => {
  it('give the first letters, never the answer', () => {
    const a = currentAnswer(startRun(setup, q('manger', 'passe-compose', 'je')));
    expect(hintFor(a)).toBe('ai…');
    expect(hintFor(currentAnswer(startRun(setup, q('parler', 'present', 'je'))))).toBe('p…');
  });
});

describe('the summary', () => {
  function runOf(outcomes: ('ok' | 'accent' | 'no')[]): Run {
    const typed = { ok: 'parle', accent: 'ai mange', no: 'xx' };
    const steps = outcomes.map((o, i): [Question, string] => [
      o === 'accent' ? q('manger', 'passe-compose', 'je') : q(i % 2 ? 'parler' : 'aimer', 'present', 'je'),
      typed[o] === 'parle' && i % 2 === 0 ? 'aime' : typed[o],
    ]);
    return play(steps);
  }

  it('counts accuracy with half for an accent, and gives stars only after enough answers', () => {
    const short = summarise(runOf(['ok', 'ok', 'ok']));
    expect(short).toMatchObject({ answered: 3, right: 3, accuracy: 1, stars: 0, counts: false });
    const long = summarise(runOf([...Array(9).fill('ok'), 'accent']));
    expect(long.answered).toBe(MIN_ANSWERS);
    expect(long.accuracy).toBeCloseTo(0.95);
    expect(long.stars).toBe(3);
    expect(summarise(runOf([...Array(8).fill('ok'), 'no', 'no'])).stars).toBe(2);
    expect(summarise(runOf([...Array(6).fill('ok'), ...Array(4).fill('no')])).stars).toBe(1);
    expect(summarise(runOf([...Array(2).fill('ok'), ...Array(8).fill('no')])).stars).toBe(0);
  });

  it('tallies by tense and lists each slip once, unless it was put right later', () => {
    const run = play([
      [q('manger', 'present', 'tu'), 'mange'],
      [q('manger', 'present', 'il'), 'mangeait'],
      [q('finir', 'present', 'il'), 'finit'],
      [q('manger', 'present', 'tu'), 'manges'],
      [q('parler', 'passe-compose', 'je'), 'x'],
    ]);
    const s = summarise(run);
    expect(s.byForm.find(f => f.form === 'present')).toMatchObject({ n: 4, credit: 2 });
    expect(s.slips.map(a => `${a.q.inf}|${a.q.form}`)).toEqual(['parler|passe-compose']);
  });
});
