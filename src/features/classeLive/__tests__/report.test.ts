import { describe, expect, it } from 'vitest';
import { classAccuracy, csvCell, csvFileName, hardest, reportCsv, toQuestion } from '../report';
import { ServerClock } from '../clock';
import type { LiveReport, ReportQuestion } from '../types';

const q = (over: Partial<ReportQuestion>): ReportQuestion => ({
  index: 0, kind: 'choice', prompt: 'la plage', choices: ['the beach', 'the page'], answer: 0, accept: null, note: null,
  asked: true, answered: 4, correct: 2, spoken: 0, avgMs: 4000, counts: [2, 2], slips: null, ...over,
});

const REPORT: LiveReport = {
  gameId: 'g', title: 'Les Vacances — Year 10', code: '123456', createdAt: '2026-12-01T09:00:00Z', endedAt: '2026-12-01T09:20:00Z', phase: 'final',
  questions: [
    q({ index: 0 }),
    q({ index: 1, kind: 'say', prompt: 'I have a sister.', choices: null, answer: null, accept: ['J’ai une sœur.'], answered: 4, correct: 1, spoken: 3, slips: [{ text: 'J’ai un sœur', count: 2 }] }),
    q({ index: 2, correct: 4 }),
    q({ index: 3, asked: false, answered: 0, correct: 0 }),
  ],
  players: [
    { nickname: '=HYPERLINK("x")', score: 2500, rank: 1, answers: [
      { index: 0, correct: true, points: 900, ms: 3000, choice: 0, said: null, spoken: false },
      { index: 1, correct: false, points: 0, ms: 5000, choice: null, said: 'J’ai un sœur', spoken: true },
    ] },
    { nickname: 'Léa, B', score: 0, rank: 2, answers: [] },
  ],
};

describe('report logic', () => {
  it('class accuracy counts only asked questions', () => {
    expect(classAccuracy(REPORT)).toBeCloseTo(7 / 12);
  });

  it('hardest: lowest share right first, below the threshold only', () => {
    expect(hardest(REPORT).map((x) => x.index)).toEqual([1, 0]);
  });

  it('toQuestion rebuilds a playable question with its note', () => {
    expect(toQuestion(q({ note: 'n' }))).toEqual({ kind: 'choice', prompt: 'la plage', choices: ['the beach', 'the page'], answer: 0, note: 'n' });
    expect(toQuestion(REPORT.questions[1])).toEqual({ kind: 'say', prompt: 'I have a sister.', accept: ['J’ai une sœur.'] });
  });
});

describe('CSV', () => {
  it('never lets a cell become a formula, and quotes commas and quotes', () => {
    expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(csvCell('+1')).toBe("'+1");
    expect(csvCell('a, b')).toBe('"a, b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell(null)).toBe('');
  });

  it('one row per player plus a class row; unasked questions are left out', () => {
    const lines = reportCsv(REPORT).split('\r\n');
    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe('Name,Rank,Points,Right,Answered,Q1: la plage,Q2: I have a sister.,Q3: la plage');
    expect(lines[1]).toBe(`"'=HYPERLINK(""x"")",1,2500,1,2,right,wrong: J’ai un sœur,`);
    expect(lines[2]).toBe('"Léa, B",2,0,0,0,,,');
    expect(lines[3]).toBe('Class % right,,,,,50%,25%,100%');
  });

  it('names the file after the game and the day', () => {
    expect(csvFileName(REPORT)).toBe('classe-live-les-vacances-year-10-2026-12-01.csv');
  });
});

describe('ServerClock', () => {
  it('takes the offset from the quickest round trip', () => {
    const c = new ServerClock();
    const local = Date.now();
    c.update(new Date(local + 10_000).toISOString(), local - 400, local + 400); // slow: offset ≈ 10 s
    c.update(new Date(local + 5_000).toISOString(), local - 20, local + 20); // quick: offset ≈ 5 s
    expect(Math.round((c.now() - Date.now()) / 1000)).toBe(5);
    c.update(new Date(local + 20_000).toISOString(), local - 900, local + 900); // slower again: ignored
    expect(Math.round((c.now() - Date.now()) / 1000)).toBe(5);
  });
});
