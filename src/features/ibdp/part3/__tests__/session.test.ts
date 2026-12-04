import { describe, expect, it } from 'vitest';
import { PART3_QUESTIONS } from '../../../../data/ibdp/part3Questions';
import {
  HOLD_LIMIT_SEC,
  PART3_INTRO_LINE,
  feedbackRequest,
  initialState,
  part3Bounds,
  part3Reducer,
  pickOpening,
  turnRequest,
  type Part3Action,
  type Part3State,
} from '../session';

const q = PART3_QUESTIONS.find((x) => x.level === 'SL' && x.themeId === 'identities')!;
const run = (state: Part3State, ...actions: Part3Action[]) => actions.reduce(part3Reducer, state);
const started = () => run(initialState('SL'), { type: 'start', level: 'SL', question: q, requestId: 'req-1' });
const resp = (over: Partial<{ reply: string; move: 'follow_up' | 'close' | 'new_theme'; theme_id: string }> = {}) => ({
  reply: 'Pourquoi ?', move: 'follow_up' as const, theme_id: 'identities', source: 'groq', ...over,
}) as never;
const answer = (s: Part3State, text = 'Je pense que oui.', turnId = 't1') => part3Reducer(part3Reducer(s, { type: 'examiner_done' }), { type: 'candidate_submit', text, turnId });

describe('part3Bounds', () => {
  it('reads 5–6 minutes from the sourced format for both levels', () => {
    expect(part3Bounds('SL')).toEqual({ minSec: 300, maxSec: 360 });
    expect(part3Bounds('HL').minSec).toBe(300);
  });
});

describe('start and the local opening', () => {
  it('opens with the signal line then the bank question, no API call, theme covered', () => {
    const s = started();
    expect(s.phase).toBe('examiner_speaking');
    expect(s.history).toEqual([{ speaker: 'examiner', text: `${PART3_INTRO_LINE} ${q.fr}` }]);
    expect(s.themesCovered).toEqual(['identities']);
    expect(s.openingQuestion).toBe(q.fr);
  });
  it('pickOpening stays in level+theme and avoids an immediate repeat', () => {
    const pool = PART3_QUESTIONS.filter((x) => x.level === 'SL' && x.themeId === 'identities');
    for (let i = 0; i < 20; i++) {
      const pick = pickOpening('SL', 'identities', Math.random, pool[0].id);
      expect(pick.level).toBe('SL');
      expect(pick.themeId).toBe('identities');
      if (pool.length > 1) expect(pick.id).not.toBe(pool[0].id);
    }
  });
});

describe('a normal turn', () => {
  it('walks examiner → candidate → waiting → examiner with history and the request shape', () => {
    let s = answer(started());
    expect(s.phase).toBe('waiting');
    const req = turnRequest(s);
    expect(req).toMatchObject({ turn_id: 't1', level: 'SL', part: 'part3', theme_id: 'identities', candidate_transcript: 'Je pense que oui.', wrap_up: false, themes_covered: ['identities'] });
    expect(req.history).toHaveLength(1);
    s = part3Reducer(s, { type: 'turn_ok', response: resp() });
    expect(s.phase).toBe('examiner_speaking');
    expect(s.history.map((l) => l.speaker)).toEqual(['examiner', 'candidate', 'examiner']);
  });
  it('ignores an empty answer and a submit outside the candidate turn', () => {
    const s = part3Reducer(started(), { type: 'examiner_done' });
    expect(part3Reducer(s, { type: 'candidate_submit', text: '  ', turnId: 'x' })).toBe(s);
    expect(part3Reducer(started(), { type: 'candidate_submit', text: 'oui', turnId: 'x' }).phase).toBe('examiner_speaking');
  });
  it('tracks a new theme in order and does not duplicate', () => {
    let s = answer(started());
    s = part3Reducer(s, { type: 'turn_ok', response: resp({ move: 'new_theme', theme_id: 'experiences' }) });
    expect(s.themeId).toBe('experiences');
    s = answer(s, 'Oui.', 't2');
    expect(turnRequest(s).themes_covered).toEqual(['identities', 'experiences']);
    s = part3Reducer(s, { type: 'turn_ok', response: resp({ theme_id: 'experiences' }) });
    expect(s.themesCovered).toEqual(['identities', 'experiences']);
  });
});

describe('timing', () => {
  it('sends wrap_up from 5:00, not before, and the reply is the closing line', () => {
    let s = part3Reducer(started(), { type: 'tick', elapsedSec: 299 });
    expect(turnRequest(answer(s)).wrap_up).toBe(false);
    s = part3Reducer(started(), { type: 'tick', elapsedSec: 300 });
    s = answer(s);
    expect(turnRequest(s).wrap_up).toBe(true);
    s = part3Reducer(s, { type: 'turn_ok', response: resp({ move: 'close' }) });
    expect(s.phase).toBe('wrapping');
    expect(s.closing).toBe(true);
    s = part3Reducer(s, { type: 'examiner_done' });
    expect(s.phase).toBe('feedback_loading');
  });
  it('a wrap_up reply is a close even if the model did not say so', () => {
    let s = answer(part3Reducer(started(), { type: 'tick', elapsedSec: 301 }));
    s = part3Reducer(s, { type: 'turn_ok', response: resp() });
    expect(s.phase).toBe('wrapping');
  });
  it('forces the end at 6:00 while the candidate is speaking or the examiner talking', () => {
    expect(part3Reducer(part3Reducer(started(), { type: 'examiner_done' }), { type: 'tick', elapsedSec: 360 }).phase).toBe('feedback_loading');
    expect(part3Reducer(started(), { type: 'tick', elapsedSec: 361 }).phase).toBe('feedback_loading');
  });
  it('at 6:00 with a request in flight, delivers that reply as the closing line, then feedback', () => {
    let s = answer(started());
    s = part3Reducer(s, { type: 'tick', elapsedSec: 360 });
    expect(s.phase).toBe('waiting');
    expect(s.forceEnd).toBe(true);
    s = part3Reducer(s, { type: 'turn_ok', response: resp() });
    expect(s.phase).toBe('wrapping');
    expect(part3Reducer(s, { type: 'examiner_done' }).phase).toBe('feedback_loading');
  });
  it('elapsed never goes backwards; ticks are ignored outside the discussion', () => {
    const s = part3Reducer(started(), { type: 'tick', elapsedSec: 100 });
    expect(part3Reducer(s, { type: 'tick', elapsedSec: 50 }).elapsedSec).toBe(100);
    expect(part3Reducer(initialState(), { type: 'tick', elapsedSec: 400 }).phase).toBe('setup');
  });
});

describe('ending, feedback and errors', () => {
  it('End discussion goes to feedback and the request carries the whole transcript', () => {
    let s = answer(started());
    s = part3Reducer(s, { type: 'turn_ok', response: resp() });
    s = part3Reducer(s, { type: 'tick', elapsedSec: 200 });
    s = part3Reducer(s, { type: 'end_now' });
    expect(s.phase).toBe('feedback_loading');
    expect(feedbackRequest(s)).toMatchObject({ request_id: 'req-1', edition: 'LB2020', part: 'part3', duration_sec: 200, themes_covered: ['identities'] });
    expect(feedbackRequest(s).transcript).toHaveLength(3);
  });
  it('a failed turn retries with the same turn_id (idempotent)', () => {
    let s = answer(started());
    s = part3Reducer(s, { type: 'turn_failed', error: { kind: 'unavailable', message: 'x' } });
    expect(s.phase).toBe('error');
    expect(s.history[s.history.length - 1]?.speaker).toBe('candidate');
    const id = s.turnId;
    s = part3Reducer(s, { type: 'retry' });
    expect(s.phase).toBe('waiting');
    expect(turnRequest(s).turn_id).toBe(id);
  });
  it('a failed feedback retries feedback with the same request_id; success stores it', () => {
    let s = part3Reducer(started(), { type: 'end_now' });
    s = part3Reducer(s, { type: 'feedback_failed', error: { kind: 'daily_limit', message: 'x' } });
    expect(s.phase).toBe('error');
    s = part3Reducer(s, { type: 'retry' });
    expect(s.phase).toBe('feedback_loading');
    expect(feedbackRequest(s).request_id).toBe('req-1');
    s = part3Reducer(s, { type: 'feedback_ok', feedback: { criteria: [] } as never });
    expect(s.phase).toBe('feedback');
  });
  it('caps the history sent to the backend', () => {
    let s = started();
    for (let i = 0; i < 20; i++) {
      s = answer(s, `réponse ${i}`, `t${i}`);
      s = part3Reducer(s, { type: 'turn_ok', response: resp() });
    }
    expect(turnRequest({ ...s, phase: 'waiting' }).history.length).toBeLessThanOrEqual(30);
    expect(feedbackRequest(s).transcript.length).toBeLessThanOrEqual(40);
  });
});

describe('forced end while answering (timer race)', () => {
  const candidate = () => part3Reducer(started(), { type: 'examiner_done' });

  it('holds the 6:00 end while an answer is recording, keeps it, and goes straight to feedback', () => {
    let s = part3Reducer(candidate(), { type: 'answering', value: true });
    s = part3Reducer(s, { type: 'tick', elapsedSec: 361 });
    expect(s.phase).toBe('candidate_turn');
    expect(s.forceEnd).toBe(true);
    s = part3Reducer(s, { type: 'candidate_submit', text: 'Ma dernière réponse.', turnId: 'late' });
    expect(s.phase).toBe('feedback_loading');
    expect(s.history[s.history.length - 1]).toEqual({ speaker: 'candidate', text: 'Ma dernière réponse.' });
    expect(feedbackRequest(s).transcript[s.history.length - 1].text).toBe('Ma dernière réponse.');
  });

  it('an empty held answer just ends the discussion', () => {
    let s = part3Reducer(candidate(), { type: 'answering', value: true });
    s = part3Reducer(s, { type: 'tick', elapsedSec: 400 });
    s = part3Reducer(s, { type: 'answering', value: false });
    expect(s.phase).toBe('feedback_loading');
  });

  it('without an answer in progress the end is immediate', () => {
    expect(part3Reducer(candidate(), { type: 'tick', elapsedSec: 360 }).phase).toBe('feedback_loading');
  });

  it('feedback_so_far after a turn error sends the transcript so far', () => {
    let s = answer(started());
    s = part3Reducer(s, { type: 'turn_failed', error: { kind: 'guest_limit', message: 'x' } });
    s = part3Reducer(s, { type: 'feedback_so_far' });
    expect(s.phase).toBe('feedback_loading');
    expect(feedbackRequest(s).transcript.some((l) => l.speaker === 'candidate')).toBe(true);
  });
});

describe('answer length', () => {
  it('slices an answer to the backend’s 4,000 characters', () => {
    const s = answer(started(), 'b'.repeat(5000));
    expect(s.history[s.history.length - 1].text).toHaveLength(4000);
  });
});

describe('hold limit', () => {
  it('holds the 6:00 end for 60 s while answering, then sets hardStop; the part then ends with or without an answer', () => {
    let s = part3Reducer(part3Reducer(started(), { type: 'examiner_done' }), { type: 'answering', value: true });
    s = part3Reducer(s, { type: 'tick', elapsedSec: 360 });
    expect(s.forceEnd).toBe(true);
    expect(s.hardStop).toBe(false);
    expect(part3Reducer(s, { type: 'tick', elapsedSec: 360 + HOLD_LIMIT_SEC - 1 }).hardStop).toBe(false);
    s = part3Reducer(s, { type: 'tick', elapsedSec: 360 + HOLD_LIMIT_SEC });
    expect(s.hardStop).toBe(true);
    expect(s.phase).toBe('candidate_turn');
    expect(part3Reducer(s, { type: 'answering', value: false }).phase).toBe('feedback_loading');
    expect(part3Reducer(s, { type: 'candidate_submit', text: 'Dit.', turnId: 'x' }).phase).toBe('feedback_loading');
  });
});
