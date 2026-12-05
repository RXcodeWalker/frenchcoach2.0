/**
 * ADR 0020: the backend marks IB orals against a generated copy of src/domain/ibdp's criteria. If
 * this fails, run `npm run ibdp:export-criteria`, then commit and push backend/ separately.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ASSESSMENT,
  CONCEPTS,
  CONCEPTS_IN_PAPER1,
  EXAM_RULES,
  LITERATURE_HL,
  ORAL_CRITERIA,
  ORAL_FORMAT,
  PAPER1_CONTEXT_NOTE,
  PRESENTATION_EXPECTATIONS,
  TEXT_CATEGORIES,
  TEXT_TYPES_STATUS,
  bandByKey,
  bandKey,
} from '../../../src/domain/ibdp';
import { CRITERIA_EXPORT_PATH, buildCriteriaExport, criteriaExportText } from '../criteriaExport';

const REPO = resolve(__dirname, '../../..');
const BACKEND_FILE = join(REPO, CRITERIA_EXPORT_PATH);

describe('IB criteria export', () => {
  it('names every band with a key that resolves back to the same band', () => {
    const exported = buildCriteriaExport();
    for (const component of ['oral', 'paper1'] as const) {
      for (const level of ['SL', 'HL'] as const) {
        for (const criterion of exported.components[component][level]) {
          criterion.bands.forEach((band, i) => {
            expect(band.bandKey).toBe(bandKey(component, level, criterion.id, i));
            expect(bandByKey(band.bandKey)?.band.descriptor).toEqual(band.descriptor);
          });
        }
      }
    }
  });

  it('copies descriptors verbatim', () => {
    const oralSlA = buildCriteriaExport().components.oral.SL[0];
    expect(oralSlA.bands.map((b) => b.descriptor)).toEqual(ORAL_CRITERIA.SL[0].bands.map((b) => b.descriptor));
  });

  it('carries the presentation expectations the B1 judge quotes (guide p.44, incl. the cultural-link rule)', () => {
    expect(buildCriteriaExport().presentationExpectations).toEqual(PRESENTATION_EXPECTATIONS);
  });

  it('carries the HL rules the HL Part 2 examiner and B1 judge quote (oral format pp.43, 50; literature pp.22–23)', () => {
    const exported = buildCriteriaExport();
    expect(exported.oralFormat).toEqual(ORAL_FORMAT);
    expect(exported.literatureHL).toEqual(LITERATURE_HL);
    expect(exported.presentationExpectations.HL).not.toHaveProperty('culturalLinks'); // p.44's rule is SL-only
  });

  it('carries the Paper 1 rules the writing judge quotes (context note p.35, concepts, text categories, exam rules)', () => {
    const exported = buildCriteriaExport();
    expect(exported.paper1ContextNote).toEqual(PAPER1_CONTEXT_NOTE);
    expect(exported.concepts).toEqual(CONCEPTS);
    expect(exported.conceptsInPaper1).toEqual(CONCEPTS_IN_PAPER1);
    expect(exported.textCategories).toEqual(TEXT_CATEGORIES);
    expect(exported.textTypesStatus).toEqual(TEXT_TYPES_STATUS);
    expect(exported.examRules).toEqual(EXAM_RULES);
    expect(exported.paper1Format).toEqual({ SL: ASSESSMENT.SL.paper1, HL: ASSESSMENT.HL.paper1 });
    // What happens outside the word range is not stated by the guide (ibdp §5): the export says so.
    expect(exported.paper1Format.SL.wordRangeEnforcement).toEqual({ kind: 'unsourced', id: 'examiner-instructions-2026' });
  });

  it('bandByKey refuses keys for no band', () => {
    expect(bandByKey('oral.SL.A.5')).toBeNull();
    expect(bandByKey('oral.SL.B.1')).toBeNull();
    expect(bandByKey('paper2.SL.A.1')).toBeNull();
    expect(bandByKey('oral.SL.B2.3')?.band).toMatchObject({ min: 5, max: 6 });
  });
});

// backend/ is a separate repository: CI checks it out, a local clone may not have it.
describe.skipIf(!existsSync(join(REPO, 'backend')))('frontend/backend IB criteria parity', () => {
  it(`${CRITERIA_EXPORT_PATH} equals the export of src/domain/ibdp (run \`npm run ibdp:export-criteria\`, push backend/)`, () => {
    expect(existsSync(BACKEND_FILE)).toBe(true);
    expect(readFileSync(BACKEND_FILE, 'utf8')).toBe(criteriaExportText());
  });
});
