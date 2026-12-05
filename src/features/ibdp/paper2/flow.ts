/**
 * flow.ts — the run of an Exam-timing sitting of Paper 2's listening section (`ibdp §6`), as pure data.
 * Every number comes from `ASSESSMENT[level].paper2` (`listeningConduct` and the listening section's
 * duration): never typed here. The section's minutes are shown to the learner, not enforced.
 */
import { ASSESSMENT, type Level } from '../../../domain/ibdp';

export interface ExamPlan {
  textCount: number;
  playsPerText: number;
  readingSec: number;
  pauseSec: number;
  /** The listening section's length in the exam (shown, not enforced). */
  sectionMinutes: number;
  sectionMarks: number;
}

export function examPlan(level: Level): ExamPlan {
  const paper2 = ASSESSMENT[level].paper2;
  const c = paper2.listeningConduct;
  const listening = paper2.sections.find((s) => s.id === 'listening')!;
  return {
    textCount: c.audioTexts,
    playsPerText: c.playsPerText,
    readingSec: c.readingTimePerTextMinutes * 60,
    pauseSec: c.pauseBeforeRepeatMinutes * 60,
    sectionMinutes: listening.durationMinutes,
    sectionMarks: listening.maxMarks,
  };
}

export type ExamPhase =
  | { kind: 'reading'; text: number }
  | { kind: 'listen'; text: number; play: number }
  | { kind: 'pause'; text: number; /** the play that just ended */ play: number }
  | { kind: 'done' };

export const FIRST_PHASE: ExamPhase = { kind: 'reading', text: 0 };

/** reading → play 1 → pause → play 2 → next text's reading … → done. */
export function nextPhase(phase: ExamPhase, plan: ExamPlan): ExamPhase {
  switch (phase.kind) {
    case 'reading':
      return { kind: 'listen', text: phase.text, play: 1 };
    case 'listen':
      if (phase.play < plan.playsPerText) return { kind: 'pause', text: phase.text, play: phase.play };
      return phase.text + 1 < plan.textCount ? { kind: 'reading', text: phase.text + 1 } : { kind: 'done' };
    case 'pause':
      return { kind: 'listen', text: phase.text, play: phase.play + 1 };
    case 'done':
      return phase;
  }
}

/** m:ss. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
