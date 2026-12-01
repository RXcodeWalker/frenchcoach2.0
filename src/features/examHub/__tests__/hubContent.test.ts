import { describe, expect, it } from 'vitest';
import { COMMUNICATION, QUALITY_OF_LANGUAGE, ROLE_PLAY, TOTAL_MARKS } from '../../../domain/igcse/rubric';
import { SUB_TOPICS_BY_AREA } from '../../../data/exam/bank/types';
import { PHASE_STARTS_DAYS_BEFORE } from '../../../services/coach/coachBrain';
import {
  COUNTDOWN_STAGES,
  SYLLABUS_CYCLES,
  allChecklistItems,
  checklistGroups,
  cycleForYear,
  dayBefore,
  daySteps,
  isBeyondPublishedCycles,
  notesAllowedInPreparation,
  papersFor,
  ruleGroups,
  stageForDaysLeft,
  topicAreasFor,
  yearOfDay,
} from '../hubContent';

describe('syllabus cycle', () => {
  it('follows the exam year: 2025–2027 until 2027, 2028–2030 from 2028', () => {
    expect(cycleForYear(null)).toBe('2025-2027');
    expect(cycleForYear(2025)).toBe('2025-2027');
    expect(cycleForYear(2027)).toBe('2025-2027');
    expect(cycleForYear(2028)).toBe('2028-2030');
    expect(cycleForYear(2030)).toBe('2028-2030');
    expect(cycleForYear(2031)).toBe('2028-2030');
    expect(isBeyondPublishedCycles(2030)).toBe(false);
    expect(isBeyondPublishedCycles(2031)).toBe(true);
  });

  it('reads the year of a local day only', () => {
    expect(yearOfDay('2027-06-03')).toBe(2027);
    expect(yearOfDay('')).toBeNull();
    expect(yearOfDay('2027-06-03T10:00:00Z')).toBeNull();
    expect(yearOfDay(undefined)).toBeNull();
  });

  it('notes in preparation are a 2028 change', () => {
    expect(notesAllowedInPreparation('2025-2027')).toBe(false);
    expect(notesAllowedInPreparation('2028-2030')).toBe(true);
    expect(SYLLABUS_CYCLES.map((c) => c.id)).toEqual(['2025-2027', '2028-2030']);
  });
});

describe('papers', () => {
  for (const cycle of ['2025-2027', '2028-2030'] as const) {
    it(`${cycle}: four papers, each task list adds up to the paper's marks, 25% each`, () => {
      const papers = papersFor(cycle);
      expect(papers.map((p) => p.number)).toEqual([1, 2, 3, 4]);
      for (const p of papers) {
        expect(p.tasks.reduce((n, t) => n + t.marks, 0), `Paper ${p.number}`).toBe(p.marks);
        expect(p.weight).toBe(25);
      }
    });
  }

  it('Paper 3 takes its numbers from the scorer’s rubric, in both cycles', () => {
    for (const cycle of ['2025-2027', '2028-2030'] as const) {
      const p3 = papersFor(cycle)[2];
      expect(p3.marks).toBe(TOTAL_MARKS);
      expect(p3.tasks.map((t) => t.marks)).toEqual([ROLE_PLAY.maxMarks, COMMUNICATION.maxMarks, QUALITY_OF_LANGUAGE.maxMarks]);
    }
  });

  it('matches the syllabus overview: marks per paper by cycle', () => {
    expect(papersFor('2025-2027').map((p) => p.marks)).toEqual([40, 45, 40, 45]);
    expect(papersFor('2028-2030').map((p) => p.marks)).toEqual([40, 40, 40, 40]);
  });
});

describe('topics', () => {
  it('lists every sub-topic of the syllabus, and conversation 1 is A or B', () => {
    for (const cycle of ['2025-2027', '2028-2030'] as const) {
      const areas = topicAreasFor(cycle);
      expect(areas.map((a) => a.area)).toEqual(['A', 'B', 'C', 'D', 'E']);
      for (const a of areas) {
        expect(a.subTopics.map((s) => s.name)).toEqual([...SUB_TOPICS_BY_AREA[a.area]]);
        expect(a.conversation).toBe(a.area === 'A' || a.area === 'B' ? 1 : 2);
      }
    }
  });

  it('the two examples that changed in 2028 read differently', () => {
    const leisure = (c: '2025-2027' | '2028-2030') =>
      topicAreasFor(c).flatMap((a) => a.subTopics).find((s) => s.name === 'Leisure time')?.examples;
    expect(leisure('2025-2027')).not.toMatch(/holidays/);
    expect(leisure('2028-2030')).toMatch(/holidays/);
  });
});

describe('the day', () => {
  it('runs prep → recording → greeting → role play → topic 1 → topic 2 → after, with only the assessed parts marked', () => {
    const steps = daySteps('2025-2027');
    expect(steps.map((s) => s.id)).toEqual(['prep', 'recording', 'greeting', 'rolePlay', 'topic1', 'topic2', 'after']);
    expect(steps.filter((s) => s.marked).map((s) => s.id)).toEqual(['rolePlay', 'topic1', 'topic2']);
  });

  it('every step and rule names its source', () => {
    for (const cycle of ['2025-2027', '2028-2030'] as const) {
      for (const s of daySteps(cycle)) expect(s.source.trim(), s.id).not.toBe('');
      for (const g of ruleGroups(cycle)) for (const r of g.rules) expect(r.source.trim(), r.id).not.toBe('');
    }
  });

  it('preparation notes follow the cycle', () => {
    const prep = (c: '2025-2027' | '2028-2030') => daySteps(c).find((s) => s.id === 'prep')!.body.join(' ');
    expect(prep('2025-2027')).toMatch(/must not write anything/);
    expect(prep('2028-2030')).toMatch(/may make notes/);
    const rule = (c: '2025-2027' | '2028-2030') => ruleGroups(c).flatMap((g) => g.rules).find((r) => r.id === 'notes')!;
    expect(rule('2025-2027').title).toBe('No notes in preparation');
    expect(rule('2028-2030').title).toMatch(/allowed in preparation/);
  });

  it('the marking rule states the rubric’s own numbers', () => {
    const marking = ruleGroups('2025-2027').flatMap((g) => g.rules).find((r) => r.id === 'marking')!;
    expect(marking.body).toContain(`${ROLE_PLAY.marksPerResponse} for each of ${ROLE_PLAY.tasks}`);
    expect(marking.body).toContain(`The total is ${TOTAL_MARKS}.`);
  });
});

describe('checklist', () => {
  it('has unique item ids, and every automatic item points at something real', () => {
    for (const cycle of ['2025-2027', '2028-2030'] as const) {
      const items = allChecklistItems(cycle);
      const ids = items.map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(items.length).toBeGreaterThan(15);
      for (const g of checklistGroups(cycle)) expect(g.items.length).toBeGreaterThan(0);
      for (const i of items) if (i.go) expect(i.go.path.startsWith('/')).toBe(true);
    }
  });

  it('keeps ids stable across cycles, so a learner’s ticks survive switching', () => {
    expect(allChecklistItems('2025-2027').map((i) => i.id)).toEqual(allChecklistItems('2028-2030').map((i) => i.id));
  });
});

describe('countdown stages', () => {
  it('use the coach’s own phase thresholds', () => {
    expect(stageForDaysLeft(200).id).toBe('build');
    expect(stageForDaysLeft(PHASE_STARTS_DAYS_BEFORE.sharpen + 1).id).toBe('build');
    expect(stageForDaysLeft(PHASE_STARTS_DAYS_BEFORE.sharpen).id).toBe('sharpen');
    expect(stageForDaysLeft(PHASE_STARTS_DAYS_BEFORE.exam_month).id).toBe('exam_month');
    expect(stageForDaysLeft(PHASE_STARTS_DAYS_BEFORE.final_week).id).toBe('final_week');
    expect(stageForDaysLeft(1).id).toBe('final_week');
    expect(stageForDaysLeft(0).id).toBe('exam_day');
    expect(COUNTDOWN_STAGES.map((s) => s.id)).toEqual(['build', 'sharpen', 'exam_month', 'final_week', 'exam_day']);
  });

  it('counts calendar days back across month and year ends', () => {
    expect(dayBefore('2027-03-01', 1)).toBe('2027-02-28');
    expect(dayBefore('2028-03-01', 1)).toBe('2028-02-29');
    expect(dayBefore('2027-01-05', 7)).toBe('2026-12-29');
    expect(dayBefore('2027-06-03', 0)).toBe('2027-06-03');
  });
});
