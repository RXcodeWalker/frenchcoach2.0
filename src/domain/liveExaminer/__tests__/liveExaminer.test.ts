import { describe, expect, it } from 'vitest';
import { classifyAnswer, endsMidThought } from '../answerSignals';
import { decideReaction, FOLLOW_UPS, MAX_FOLLOW_UPS, type QuestionProgress } from '../reactions';
import { DEFAULT_TURN_CONFIG as C, endSilenceFor, openTurn, tickBargeIn, tickTurn, type TurnState } from '../turnTaking';
import { answerTurn, CLOSING_LINE, startConversation } from '../conversation';

const fresh: QuestionProgress = { followUps: 0, repeats: 0, used: [], acknowledgements: 0 };

describe('classifyAnswer', () => {
  it.each([
    ['', 'silent'],
    ['euh', 'silent'],
    ['Oui.', 'yes'],
    ['euh oui madame', 'yes'],
    ['bien sûr', 'yes'],
    ['Non.', 'no'],
    ['pas vraiment', 'no'],
    ['Pardon ?', 'notUnderstood'],
    ['Vous pouvez répéter la question ?', 'notUnderstood'],
    ['je ne sais pas', 'dontKnow'],
    ["J'aime le foot.", 'short'],
    ["J'aime le foot parce que c'est amusant.", 'shortReasoned'],
    ["J'aime beaucoup le foot parce que je joue avec mes amis tous les samedis au parc.", 'developed'],
  ])('%j → %s', (text, kind) => {
    expect(classifyAnswer(text)).toBe(kind);
  });
});

describe('endsMidThought', () => {
  it('holds on connectors and hesitations, not on a finished clause', () => {
    expect(endsMidThought("j'aime le foot parce que")).toBe(true);
    expect(endsMidThought("j'aime le foot et")).toBe(true);
    expect(endsMidThought('je joue euh')).toBe(true);
    expect(endsMidThought("j'aime le foot")).toBe(false);
  });
});

describe('decideReaction', () => {
  it('a bare yes gets "Pourquoi ?" straight away', () => {
    expect(decideReaction('Oui.', fresh)).toMatchObject({ action: 'followUp', line: FOLLOW_UPS.why });
  });
  it('a bare no gets "Pourquoi pas ?"', () => {
    expect(decideReaction('Non.', fresh)).toMatchObject({ action: 'followUp', line: FOLLOW_UPS.whyNot });
  });
  it('a short answer with a reason asks for more, not "Pourquoi ?"', () => {
    expect(decideReaction("Oui parce que c'est amusant.", fresh).line).toBe(FOLLOW_UPS.else);
  });
  it('never asks the same follow-up twice on one question', () => {
    const r = decideReaction('Oui.', { ...fresh, followUps: 1, used: [FOLLOW_UPS.why] });
    expect(r.line).not.toBe(FOLLOW_UPS.why);
    expect(r.action).toBe('followUp');
  });
  it('moves on after the follow-up cap', () => {
    expect(decideReaction('Oui.', { ...fresh, followUps: MAX_FOLLOW_UPS }).action).toBe('next');
  });
  it('repeats once on "Pardon ?", then moves on', () => {
    expect(decideReaction('Pardon ?', fresh).action).toBe('repeat');
    expect(decideReaction('Pardon ?', { ...fresh, repeats: 1 }).action).toBe('next');
  });
  it('a short turn after an already developed answer moves on', () => {
    const soFar = "J'aime beaucoup le foot parce que je joue avec mes amis tous les samedis au parc.";
    expect(decideReaction('Oui.', { ...fresh, followUps: 1, used: [FOLLOW_UPS.why] }, soFar).action).toBe('next');
  });
});

describe('tickTurn', () => {
  const run = (frames: Array<[number, number, string]>, start = 0) => {
    let s: TurnState = openTurn(start);
    const events: Array<[number, string]> = [];
    for (const [now, level, transcript] of frames) {
      const r = tickTurn(s, { now, level, transcript });
      s = r.state;
      if (r.event) events.push([now, r.event]);
    }
    return events;
  };
  const frames = (from: number, to: number, level: number, transcript: string) => {
    const out: Array<[number, number, string]> = [];
    for (let t = from; t <= to; t += 50) out.push([t, level, transcript]);
    return out;
  };

  it('ends a bare "oui" after the short closed-answer silence', () => {
    const events = run([...frames(0, 400, 0.5, 'oui'), ...frames(450, 2000, 0, 'oui')]);
    const end = events.find(([, e]) => e === 'turnEnd');
    expect(end?.[0]).toBeGreaterThanOrEqual(400 + C.endSilenceClosedMs);
    expect(end?.[0]).toBeLessThan(400 + C.endSilenceMs);
  });

  it('waits longer when the captions stop on "parce que"', () => {
    const events = run([...frames(0, 1000, 0.5, "j'aime le foot parce que"), ...frames(1050, 3000, 0, "j'aime le foot parce que")]);
    expect(events.find(([, e]) => e === 'turnEnd')).toBeUndefined();
    expect(endSilenceFor("j'aime le foot parce que")).toBe(C.endSilenceHoldMs);
  });

  it('never ends on noise the recogniser did not turn into words', () => {
    const events = run([...frames(0, 400, 0.5, ''), ...frames(450, 3000, 0, '')]);
    expect(events.map(([, e]) => e)).toEqual(['speechStart']);
  });

  it('reports no response after the long wait', () => {
    const events = run(frames(0, C.noResponseMs + 100, 0, ''));
    expect(events[events.length - 1]?.[1]).toBe('noResponse');
  });
});

describe('tickBargeIn', () => {
  it('needs sustained loud voice, not a click', () => {
    let s = { runStart: null as number | null };
    let fired = false;
    for (let t = 0; t <= 500; t += 50) {
      const r = tickBargeIn(s, { now: t, level: t < 100 ? 0.6 : 0 });
      s = r.state;
      fired ||= r.bargeIn;
    }
    expect(fired).toBe(false);
    for (let t = 600; t <= 1000; t += 50) {
      const r = tickBargeIn(s, { now: t, level: 0.6 });
      s = r.state;
      fired ||= r.bargeIn;
    }
    expect(fired).toBe(true);
  });
});

describe('conversation', () => {
  it('yes → Pourquoi ? → reason → next question → … → closing', () => {
    const meta = { decideMs: 700, bargedIn: false };
    let { state, say } = startConversation(['Tu aimes le sport ?', 'Tu as un animal ?']);
    expect(say[say.length - 1]).toBe('Tu aimes le sport ?');
    ({ state, say } = answerTurn(state, 'Oui.', meta));
    expect(say).toEqual([FOLLOW_UPS.why]);
    ({ state, say } = answerTurn(state, "Parce que c'est bon pour la santé et je joue au foot avec mes copains le week-end.", meta));
    expect(say[say.length - 1]).toBe('Tu as un animal ?');
    ({ state, say } = answerTurn(state, 'Non.', meta));
    expect(say).toEqual([FOLLOW_UPS.whyNot]);
    ({ state, say } = answerTurn(state, 'Je ne sais pas.', meta));
    expect(say[say.length - 1]).toBe(CLOSING_LINE);
    expect(state.done).toBe(true);
    expect(state.turns).toHaveLength(4);
  });
});
