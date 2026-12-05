import { describe, expect, it } from 'vitest';
import { ASSESSMENT } from '../../../../domain/ibdp';
import { FIRST_PHASE, clock, examPlan, nextPhase, type ExamPhase } from '../flow';

describe('examPlan', () => {
  it.each(['SL', 'HL'] as const)('reads every number from ASSESSMENT.%s.paper2', (level) => {
    const p2 = ASSESSMENT[level].paper2;
    const plan = examPlan(level);
    expect(plan.textCount).toBe(p2.listeningConduct.audioTexts);
    expect(plan.playsPerText).toBe(p2.listeningConduct.playsPerText);
    expect(plan.readingSec).toBe(p2.listeningConduct.readingTimePerTextMinutes * 60);
    expect(plan.pauseSec).toBe(p2.listeningConduct.pauseBeforeRepeatMinutes * 60);
    expect(plan.sectionMinutes).toBe(p2.sections.find((s) => s.id === 'listening')!.durationMinutes);
    expect(plan.sectionMarks).toBe(p2.sections.find((s) => s.id === 'listening')!.maxMarks);
  });
});

describe('nextPhase', () => {
  it('runs reading, play 1, pause, play 2 for each text, then done', () => {
    const plan = examPlan('SL');
    const seen: string[] = [];
    let p: ExamPhase = FIRST_PHASE;
    while (p.kind !== 'done') {
      seen.push(p.kind === 'listen' ? `listen${p.text}.${p.play}` : `${p.kind}${p.text}`);
      p = nextPhase(p, plan);
    }
    expect(seen).toEqual([
      'reading0', 'listen0.1', 'pause0', 'listen0.2',
      'reading1', 'listen1.1', 'pause1', 'listen1.2',
      'reading2', 'listen2.1', 'pause2', 'listen2.2',
    ]);
    expect(nextPhase(p, plan)).toBe(p);
  });
});

describe('clock', () => {
  it('formats m:ss', () => {
    expect(clock(240)).toBe('4:00');
    expect(clock(119.2)).toBe('2:00');
    expect(clock(-3)).toBe('0:00');
  });
});
