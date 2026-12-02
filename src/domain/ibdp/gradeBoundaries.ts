/**
 * French B grade boundaries from past sessions — IB "Grade boundaries for Diploma programme
 * coordinators" tables, read from third-party mirrors (the IB itself distributes them to schools
 * only, via IBIS). Transcribed by script with a contiguity check; see `verification-log.md`.
 * Spec `ibdp §8`, ADR 0019 amendment (2026-12-02).
 *
 * Boundaries move every session and differ by timezone (TZ). They describe past exams, not the
 * learner's: the only honest use is a RANGE across real sittings, labelled as past sessions —
 * never "your grade" or "predicted grade". `from[g - 1]` is the lowest mark for grade g.
 */

import type { ExamSession } from './editions';
import type { Level } from './course';
import { doc, unsourced, type SourceRef } from './sources';

export type BoundaryScale = 'oral' | 'paper1' | 'listening' | 'reading' | 'final';

/** Maximum mark of each scale. `final` is the weighted 0–100 total. */
export const SCALE_MAX: Record<BoundaryScale, number> = { oral: 30, paper1: 30, listening: 25, reading: 40, final: 100 };

type Froms = readonly [0, number, number, number, number, number, number];

export interface BoundarySitting {
  id: string;
  session: ExamSession;
  level: Level;
  timezone: 0 | 1 | 2 | 3;
  /** Lowest mark for grades 1–7 on each scale published for this sitting. */
  from: Partial<Record<BoundaryScale, Froms>>;
  source: SourceRef;
}

const M24 = (page: number) => doc('boundaries-m2024-languages', page, 'paraphrase');
const M25 = (page: number) => doc('boundaries-m2025', page, 'paraphrase');
const N25 = (page: number) => doc('boundaries-n2025', page, 'paraphrase');
const may = (year: number): ExamSession => ({ series: 'may', year });
const nov = (year: number): ExamSession => ({ series: 'november', year });

export const GRADE_BOUNDARIES: readonly BoundarySitting[] = [
  {
    id: 'm2024-sl-tz1',
    session: may(2024),
    level: 'SL',
    timezone: 1,
    from: {
      oral: [0, 3, 6, 11, 16, 22, 27],
      paper1: [0, 4, 8, 11, 16, 21, 26],
      listening: [0, 4, 7, 10, 13, 16, 19],
      reading: [0, 7, 13, 17, 22, 28, 33],
      final: [0, 12, 24, 37, 51, 67, 81],
    },
    source: M24(2),
  },
  {
    id: 'm2024-sl-tz2',
    session: may(2024),
    level: 'SL',
    timezone: 2,
    from: {
      oral: [0, 3, 6, 11, 16, 22, 27],
      paper1: [0, 3, 6, 11, 16, 20, 25],
      listening: [0, 4, 7, 10, 13, 16, 19],
      reading: [0, 7, 14, 17, 23, 28, 34],
      final: [0, 11, 23, 37, 52, 66, 81],
    },
    source: M24(2),
  },
  {
    id: 'm2025-hl-tz1',
    session: may(2025),
    level: 'HL',
    timezone: 1,
    from: {
      oral: [0, 4, 7, 13, 18, 22, 27],
      paper1: [0, 6, 12, 15, 19, 23, 27],
      listening: [0, 5, 9, 12, 15, 18, 21],
      reading: [0, 6, 12, 21, 25, 30, 34],
      final: [0, 15, 30, 46, 59, 72, 85],
    },
    source: M25(18),
  },
  {
    id: 'm2025-hl-tz2',
    session: may(2025),
    level: 'HL',
    timezone: 2,
    from: {
      oral: [0, 4, 7, 13, 18, 22, 27],
      paper1: [0, 6, 11, 16, 19, 23, 26],
      listening: [0, 5, 9, 12, 15, 18, 21],
      reading: [0, 6, 12, 20, 24, 29, 33],
      final: [0, 15, 29, 46, 59, 71, 83],
    },
    source: M25(19),
  },
  {
    id: 'm2025-hl-tz3',
    session: may(2025),
    level: 'HL',
    timezone: 3,
    from: {
      oral: [0, 4, 7, 13, 18, 22, 27],
      paper1: [0, 6, 11, 16, 19, 22, 25],
      listening: [0, 5, 9, 12, 15, 18, 21],
      reading: [0, 6, 12, 20, 24, 29, 33],
      final: [0, 15, 29, 46, 59, 70, 83],
    },
    source: M25(19),
  },
  {
    id: 'm2025-sl-tz1',
    session: may(2025),
    level: 'SL',
    timezone: 1,
    from: {
      oral: [0, 3, 6, 11, 16, 22, 27],
      paper1: [0, 4, 8, 12, 17, 22, 27],
      listening: [0, 3, 6, 10, 13, 17, 20],
      reading: [0, 6, 12, 15, 20, 26, 31],
      final: [0, 10, 23, 36, 51, 68, 82],
    },
    source: M25(19),
  },
  {
    id: 'm2025-sl-tz2',
    session: may(2025),
    level: 'SL',
    timezone: 2,
    from: {
      oral: [0, 3, 6, 11, 16, 22, 27],
      paper1: [0, 4, 7, 11, 16, 20, 25],
      listening: [0, 3, 6, 10, 13, 17, 20],
      reading: [0, 6, 11, 15, 20, 26, 31],
      final: [0, 10, 21, 35, 50, 66, 80],
    },
    source: M25(20),
  },
  {
    id: 'm2025-sl-tz3',
    session: may(2025),
    level: 'SL',
    timezone: 3,
    from: {
      oral: [0, 3, 6, 11, 16, 22, 27],
      paper1: [0, 4, 7, 10, 15, 21, 26],
      listening: [0, 3, 6, 10, 13, 17, 20],
      reading: [0, 6, 11, 14, 20, 26, 32],
      final: [0, 10, 21, 34, 49, 67, 82],
    },
    source: M25(20),
  },
  { id: 'n2025-hl-tz0', session: nov(2025), level: 'HL', timezone: 0, from: { final: [0, 14, 29, 48, 61, 73, 87] }, source: N25(10) },
  { id: 'n2025-sl-tz1', session: nov(2025), level: 'SL', timezone: 1, from: { final: [0, 12, 24, 37, 52, 67, 82] }, source: N25(10) },
  { id: 'n2025-sl-tz3', session: nov(2025), level: 'SL', timezone: 3, from: { final: [0, 12, 24, 37, 53, 68, 84] }, source: N25(11) },
];

export type Grade = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** The grade a whole mark earned in one past sitting, or `null` if the sitting has no such scale or the mark is invalid. */
export function gradeInSitting(sitting: BoundarySitting, scale: BoundaryScale, mark: number): Grade | null {
  const from = sitting.from[scale];
  if (!from || !Number.isInteger(mark) || mark < 0 || mark > SCALE_MAX[scale]) return null;
  let grade = 1;
  for (let g = 2; g <= 7; g += 1) if (mark >= from[g - 1]) grade = g;
  return grade as Grade;
}

export interface PastGradeRange {
  min: Grade;
  max: Grade;
  /** The sittings the range is drawn from (show them: "May 2024–Nov 2025, N sittings"). */
  sittingIds: readonly string[];
}

/** Lowest and highest grade `mark` would have earned across every past sitting of `level` that published `scale`. */
export function pastGradeRange(level: Level, scale: BoundaryScale, mark: number): PastGradeRange | null {
  const hits = GRADE_BOUNDARIES.filter((s) => s.level === level)
    .map((s) => ({ id: s.id, grade: gradeInSitting(s, scale, mark) }))
    .filter((h): h is { id: string; grade: Grade } => h.grade !== null);
  if (hits.length === 0) return null;
  const grades = hits.map((h) => h.grade);
  return {
    min: Math.min(...grades) as Grade,
    max: Math.max(...grades) as Grade,
    sittingIds: hits.map((h) => h.id),
  };
}

/** Component marks → the 0–100 `final` scale: each mark as a share of its maximum × 25, summed and rounded. */
export const FINAL_MARK_FORMULA_SOURCE: SourceRef = unsourced('final-mark-formula');

export function finalMark(marks: { oral: number; paper1: number; listening: number; reading: number }): number {
  const parts = (['oral', 'paper1', 'listening', 'reading'] as const).map((scale) => (marks[scale] / SCALE_MAX[scale]) * 25);
  return Math.round(parts.reduce((a, b) => a + b, 0));
}
