import { describe, expect, it } from 'vitest';
import {
  isIbLearner, isSessionPast, formatSession, ibdpReadiness, ibdpSessionOptions, levelLabel, parseExamProgramme, parseIbdpProfile,
} from '../profile';

const keys = (now: Date) => ibdpSessionOptions(now).map(formatSession);

describe('ibdpSessionOptions', () => {
  it('on 2026-12-03 starts at May 2027 and runs through November 2029', () => {
    const list = keys(new Date(2026, 11, 3));
    expect(list[0]).toBe('May 2027');
    expect(list[list.length - 1]).toBe('November 2029');
    expect(list).toContain('May 2029');
    expect(list).toHaveLength(6);
  });
  it('treats May as past from 1 June', () => {
    expect(keys(new Date(2027, 4, 31))[0]).toBe('May 2027');
    expect(keys(new Date(2027, 5, 1))[0]).toBe('November 2027');
  });
  it('treats November as past from 1 December', () => {
    expect(keys(new Date(2027, 10, 30))[0]).toBe('November 2027');
    expect(keys(new Date(2027, 11, 1))[0]).toBe('May 2028');
  });
  it('is in session order', () => {
    const list = keys(new Date(2026, 0, 10));
    expect(list.slice(0, 3)).toEqual(['May 2026', 'November 2026', 'May 2027']);
  });
});

describe('ibdpReadiness', () => {
  const at = (series: 'may' | 'november', year: number) => ibdpReadiness({ level: 'SL', session: { series, year } });
  it('May and November 2028 are ready on LB2020', () => {
    expect(at('may', 2028)).toEqual({ status: 'ready', edition: 'LB2020' });
    expect(at('november', 2028)).toEqual({ status: 'ready', edition: 'LB2020' });
  });
  it('May 2029 onward is not covered (LB2029 announced, not transcribed)', () => {
    expect(at('may', 2029)).toEqual({ status: 'not-covered', edition: 'LB2029' });
    expect(at('november', 2030)).toEqual({ status: 'not-covered', edition: 'LB2029' });
  });
});

describe('parseIbdpProfile', () => {
  it('accepts a valid profile', () => {
    expect(parseIbdpProfile({ level: 'HL', session: { series: 'may', year: 2028 } })).toEqual({
      level: 'HL', session: { series: 'may', year: 2028 },
    });
  });
  it.each([
    null, undefined, 'x', 3, [], {},
    { level: 'XL', session: { series: 'may', year: 2028 } },
    { level: 'SL', session: { series: 'june', year: 2028 } },
    { level: 'SL', session: { series: 'may', year: 2028.5 } },
    { level: 'SL', session: { series: 'may', year: '2028' } },
    { level: 'SL', session: { series: 'may', year: 1999 } },
    { level: 'SL', session: { series: 'may', year: 9999 } },
    { level: 'SL', session: null },
  ])('rejects garbage %j', (raw) => {
    expect(parseIbdpProfile(raw)).toBeNull();
  });
  it('drops unknown extra fields', () => {
    expect(parseIbdpProfile({ level: 'SL', session: { series: 'november', year: 2027, x: 1 }, y: 2 })).toEqual({
      level: 'SL', session: { series: 'november', year: 2027 },
    });
  });
});

describe('labels and programme parsing', () => {
  it('formats sessions and French level names', () => {
    expect(formatSession({ series: 'may', year: 2028 })).toBe('May 2028');
    expect(formatSession({ series: 'november', year: 2027 })).toBe('November 2027');
    expect(levelLabel('SL', true)).toBe('NM');
    expect(levelLabel('HL', true)).toBe('NS');
  });
  it('defaults the programme to IGCSE', () => {
    expect(parseExamProgramme('ibdp')).toBe('ibdp');
    expect(parseExamProgramme('junk')).toBe('igcse0520');
    expect(parseExamProgramme(null)).toBe('igcse0520');
  });
});

describe('isSessionPast', () => {
  const may = { series: 'may' as const, year: 2027 };
  const nov = { series: 'november' as const, year: 2027 };
  it('May is past from 1 June, November from 1 December', () => {
    expect(isSessionPast(may, new Date(2027, 4, 31))).toBe(false);
    expect(isSessionPast(may, new Date(2027, 5, 1))).toBe(true);
    expect(isSessionPast(nov, new Date(2027, 10, 30))).toBe(false);
    expect(isSessionPast(nov, new Date(2027, 11, 1))).toBe(true);
  });
  it('earlier years are past, later years are not', () => {
    expect(isSessionPast(may, new Date(2028, 0, 1))).toBe(true);
    expect(isSessionPast(nov, new Date(2026, 11, 31))).toBe(false);
  });
});

describe('isIbLearner', () => {
  it('is only the exam track on the IB programme', () => {
    expect(isIbLearner({ learnerTrack: 'exam', examProgramme: 'ibdp' })).toBe(true);
    expect(isIbLearner({ learnerTrack: 'junior', examProgramme: 'ibdp' })).toBe(false);
    expect(isIbLearner({ learnerTrack: 'exam', examProgramme: 'igcse0520' })).toBe(false);
    expect(isIbLearner({ learnerTrack: 'exam' })).toBe(false);
  });
});
