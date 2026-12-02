/**
 * Past-session grade boundaries (ADR 0019 amendment 2026-12-02, spec `ibdp §8`): tables are
 * well-formed, and the only grade the module hands out is a RANGE across real past sittings.
 */
import { describe, expect, it } from 'vitest';
import { GRADE_BOUNDARIES, SCALE_MAX, finalMark, gradeInSitting, pastGradeRange } from '../index';

describe('French B grade boundaries', () => {
  it('every table starts at 0, rises strictly and stays within the scale maximum', () => {
    for (const sitting of GRADE_BOUNDARIES) {
      for (const [scale, from] of Object.entries(sitting.from)) {
        expect(from[0], `${sitting.id} ${scale}`).toBe(0);
        for (let g = 1; g < 7; g += 1) expect(from[g]).toBeGreaterThan(from[g - 1]);
        expect(from[6]).toBeLessThanOrEqual(SCALE_MAX[scale as keyof typeof SCALE_MAX]);
      }
    }
  });

  it('holds 11 sittings: May 2024 SL (2), May 2025 SL and HL (6), November 2025 (3)', () => {
    expect(GRADE_BOUNDARIES).toHaveLength(11);
    expect(new Set(GRADE_BOUNDARIES.map((s) => s.id)).size).toBe(11);
  });

  it('the oral grade 7 boundary was 27/30 in every sitting with component tables', () => {
    for (const s of GRADE_BOUNDARIES) if (s.from.oral) expect(s.from.oral[6]).toBe(27);
  });

  it('gradeInSitting reads boundaries inclusively and rejects invalid marks', () => {
    const sl = GRADE_BOUNDARIES.find((s) => s.id === 'm2025-sl-tz1')!;
    expect(gradeInSitting(sl, 'oral', 27)).toBe(7);
    expect(gradeInSitting(sl, 'oral', 26)).toBe(6);
    expect(gradeInSitting(sl, 'oral', 0)).toBe(1);
    expect(gradeInSitting(sl, 'oral', 31)).toBeNull();
    expect(gradeInSitting(sl, 'oral', 20.5)).toBeNull();
    const nov = GRADE_BOUNDARIES.find((s) => s.id === 'n2025-sl-tz1')!;
    expect(gradeInSitting(nov, 'paper1', 20)).toBeNull();
  });

  it('pastGradeRange spans the sittings and names them', () => {
    const range = pastGradeRange('SL', 'final', 81)!;
    expect(range.min).toBe(6);
    expect(range.max).toBe(7);
    expect(range.sittingIds.length).toBe(7); // May 2024 ×2, May 2025 ×3, Nov 2025 ×2
    expect(pastGradeRange('HL', 'paper1', 26)).toMatchObject({ min: 6, max: 7 });
  });

  it('finalMark weights the four components equally to 0–100', () => {
    expect(finalMark({ oral: 30, paper1: 30, listening: 25, reading: 40 })).toBe(100);
    expect(finalMark({ oral: 0, paper1: 0, listening: 0, reading: 0 })).toBe(0);
    expect(finalMark({ oral: 15, paper1: 15, listening: 12.5, reading: 20 })).toBe(50);
  });
});
