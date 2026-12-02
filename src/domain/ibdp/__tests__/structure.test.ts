/**
 * Internal consistency of the IB DP French B foundation (ADR 0019, spec `ibdp §4`–`§8`).
 * Every number below is stated in the LB2020 guide; these tests catch transcription drift
 * (a weight that no longer sums, a band gap, a missing theme) — not the guide's wording, which
 * `npm run ibdp:verify-guide` checks against a local copy.
 */
import { describe, expect, it } from 'vitest';
import {
  AIMS,
  ASSESSMENT,
  ASSESSMENT_OBJECTIVES,
  COMMAND_TERMS,
  CONCEPTS,
  LEVELS,
  LEVEL_FACTS,
  LISTENING_ITEM_FORMATS,
  LISTENING_MARKING_RULES,
  ORAL_CRITERIA,
  ORAL_FORMAT,
  PAPER1_CRITERIA,
  PRESENTATION_EXPECTATIONS,
  TEXT_CATEGORIES,
  THEMES,
  bandForMark,
  componentWeights,
  type Criterion,
} from '../index';

function expectContiguousBands(criterion: Criterion): void {
  const bands = criterion.bands;
  expect(bands[0]).toMatchObject({ min: 0, max: 0 });
  for (let i = 1; i < bands.length; i += 1) {
    expect(bands[i].min, `${criterion.id} band ${i}`).toBe(bands[i - 1].max + 1);
    expect(bands[i].max).toBeGreaterThanOrEqual(bands[i].min);
    expect(bands[i].descriptor.length).toBeGreaterThan(0);
  }
  expect(bands[bands.length - 1].max).toBe(criterion.maxMarks);
}

describe('course facts', () => {
  it('has SL and HL with the guide’s teaching hours and HL-only literature', () => {
    expect(LEVELS).toEqual(['SL', 'HL']);
    expect(LEVEL_FACTS.SL.teachingHours).toBe(150);
    expect(LEVEL_FACTS.HL.teachingHours).toBe(240);
    expect(LEVEL_FACTS.SL.literaryWorks).toBe(0);
    expect(LEVEL_FACTS.HL.literaryWorks).toBe(2);
  });

  it('has 8 aims, 5 assessment objectives numbered 1–5, and 11 command terms citing only those objectives', () => {
    expect(AIMS.items).toHaveLength(8);
    expect(ASSESSMENT_OBJECTIVES.map((ao) => ao.id)).toEqual([1, 2, 3, 4, 5]);
    expect(COMMAND_TERMS).toHaveLength(11);
    for (const term of COMMAND_TERMS) {
      expect(term.objectives.length).toBeGreaterThan(0);
      for (const ao of term.objectives) expect([1, 2, 3, 4, 5]).toContain(ao);
    }
  });
});

describe('syllabus content', () => {
  it('has exactly the five prescribed themes, each with a guiding principle, topics and four possible questions', () => {
    expect(THEMES.map((t) => t.id)).toEqual([
      'identities',
      'experiences',
      'human-ingenuity',
      'social-organization',
      'sharing-the-planet',
    ]);
    expect(THEMES.map((t) => t.recommendedTopics.length)).toEqual([5, 6, 5, 6, 7]);
    for (const theme of THEMES) {
      expect(theme.guidingPrinciple).toMatch(/^Explore /);
      expect(theme.possibleQuestions).toHaveLength(4);
      for (const q of theme.possibleQuestions) expect(q.endsWith('?')).toBe(true);
      expect(theme.french.name.length).toBeGreaterThan(0);
    }
  });

  it('gives every topic a unique id and the IB French name in the same position', () => {
    const ids = THEMES.flatMap((t) => t.recommendedTopics.map((topic) => topic.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(29);
    for (const theme of THEMES) {
      expect(theme.french.topics).toHaveLength(theme.recommendedTopics.length);
      expect(theme.french.guidingPrinciple).toMatch(/^Explorer /);
    }
    expect(THEMES.map((t) => t.french.name)).toEqual([
      'Identités',
      'Expériences',
      'Ingéniosité humaine',
      'Organisation sociale',
      'Partage de la planète',
    ]);
  });

  it('has the five concepts in the guide’s order', () => {
    expect(CONCEPTS.map((c) => c.id)).toEqual(['audience', 'context', 'purpose', 'meaning', 'variation']);
    for (const concept of CONCEPTS) expect(concept.stimulusQuestions).toHaveLength(2);
  });

  it('has three text categories with the guide’s example counts', () => {
    expect(TEXT_CATEGORIES.map((c) => c.id)).toEqual(['personal', 'professional', 'mass-media']);
    expect(TEXT_CATEGORIES.map((c) => c.examples.length)).toEqual([5, 9, 19]);
  });
});

describe('assessment outline', () => {
  it.each(LEVELS)('%s weights sum to 100 (75 external + 25 internal)', (level) => {
    const a = ASSESSMENT[level];
    const weights = componentWeights(level);
    expect(weights.paper1 + weights.paper2 + weights.individualOral).toBe(100);
    expect(a.externalWeightPercent).toBe(weights.paper1 + weights.paper2);
    expect(a.internalWeightPercent).toBe(weights.individualOral);
    expect(a.externalWeightPercent).toBe(75);
  });

  it.each(LEVELS)('%s external time equals Paper 1 + Paper 2', (level) => {
    const a = ASSESSMENT[level];
    expect(a.externalDurationMinutes).toBe(a.paper1.durationMinutes + a.paper2.durationMinutes);
  });

  it.each(LEVELS)('%s Paper 2 sections add up (time, marks, weight)', (level) => {
    const p2 = ASSESSMENT[level].paper2;
    const [listening, reading] = p2.sections;
    expect(listening.id).toBe('listening');
    expect(reading.id).toBe('reading');
    expect(listening.durationMinutes + reading.durationMinutes).toBe(p2.durationMinutes);
    expect(listening.maxMarks + reading.maxMarks).toBe(p2.maxMarks);
    expect(listening.weightPercent + reading.weightPercent).toBe(p2.weightPercent);
    expect([listening.maxMarks, reading.maxMarks]).toEqual([25, 40]);
  });

  it.each(LEVELS)('%s listening is run as the May 2025 paper states: 3 texts, each played twice', (level) => {
    expect(ASSESSMENT[level].paper2.listeningConduct).toMatchObject({
      audioTexts: 3,
      playsPerText: 2,
      pauseBeforeRepeatMinutes: 2,
      readingTimePerTextMinutes: 4,
      defaultMarksPerQuestion: 1,
    });
  });

  it('lists the listening item formats seen, with gap-fill at HL only', () => {
    expect(LISTENING_ITEM_FORMATS.map((f) => f.id)).toEqual([
      'short-answer',
      'who-says-what',
      'multiple-choice-abc',
      'choose-n-true-statements',
      'gap-fill-max-three-words',
    ]);
    expect(LISTENING_ITEM_FORMATS.find((f) => f.id === 'gap-fill-max-three-words')?.seenIn).toEqual(['HL']);
    expect(LISTENING_MARKING_RULES.rules.length).toBeGreaterThanOrEqual(5);
  });

  it('requires SL presentations to link to the target culture(s) (August 2021 update)', () => {
    expect(PRESENTATION_EXPECTATIONS.SL.should).toContain('make clear links to the target culture(s)');
    expect(PRESENTATION_EXPECTATIONS.SL.culturalLinks).toMatch(/will not score full marks for Criterion B1/);
  });

  it('pins the level differences the guide states', () => {
    expect(ASSESSMENT.SL.paper1.durationMinutes).toBe(75);
    expect(ASSESSMENT.HL.paper1.durationMinutes).toBe(90);
    expect(ASSESSMENT.SL.paper1.wordRange).toEqual({ min: 250, max: 400 });
    expect(ASSESSMENT.HL.paper1.wordRange).toEqual({ min: 450, max: 600 });
    expect(ASSESSMENT.SL.paper2.sections[0].durationMinutes).toBe(45);
    expect(ASSESSMENT.HL.paper2.sections[0].durationMinutes).toBe(60);
    expect(ASSESSMENT.SL.individualOral).toMatchObject({ stimulus: 'visual', preparationMinutes: 15, extractApproxMaxWords: null });
    expect(ASSESSMENT.HL.individualOral).toMatchObject({ stimulus: 'literary-extract', preparationMinutes: 20, extractApproxMaxWords: 300 });
  });

  it.each(LEVELS)('%s oral parts span exactly the stated 12–15 minutes', (level) => {
    const oral = ASSESSMENT[level].individualOral;
    const min = oral.parts.reduce((sum, part) => sum + part.minutes.min, 0);
    const max = oral.parts.reduce((sum, part) => sum + part.minutes.max, 0);
    expect({ min, max }).toEqual(oral.durationMinutes);
    expect(ORAL_FORMAT[level].parts.map((p) => p.id)).toEqual(['preparation', ...oral.parts.map((p) => p.id)]);
  });
});

describe('criteria and markbands', () => {
  it.each(LEVELS)('%s Paper 1 criteria are A/B/C worth 12/12/6 = 30, with contiguous bands', (level) => {
    const criteria = PAPER1_CRITERIA[level];
    expect(criteria.map((c) => [c.id, c.maxMarks])).toEqual([
      ['A', 12],
      ['B', 12],
      ['C', 6],
    ]);
    expect(criteria.reduce((sum, c) => sum + c.maxMarks, 0)).toBe(ASSESSMENT[level].paper1.maxMarks);
    criteria.forEach(expectContiguousBands);
  });

  it.each(LEVELS)('%s oral criteria are A/B1/B2/C worth 12/6/6/6 = 30, with contiguous bands', (level) => {
    const criteria = ORAL_CRITERIA[level];
    expect(criteria.map((c) => [c.id, c.maxMarks])).toEqual([
      ['A', 12],
      ['B1', 6],
      ['B2', 6],
      ['C', 6],
    ]);
    expect(criteria.reduce((sum, c) => sum + c.maxMarks, 0)).toBe(ASSESSMENT[level].individualOral.maxMarks);
    criteria.forEach(expectContiguousBands);
  });

  it('keeps level-specific descriptors apart where the guide differs', () => {
    expect(PAPER1_CRITERIA.SL[0].bands).not.toEqual(PAPER1_CRITERIA.HL[0].bands);
    expect(ORAL_CRITERIA.SL[0].bands).not.toEqual(ORAL_CRITERIA.HL[0].bands);
    expect(ORAL_CRITERIA.SL[1].name).toBe('Message—visual stimulus');
    expect(ORAL_CRITERIA.HL[1].name).toBe('Message—literary extract');
    // Paper 1 B and C, and oral B2 and C, are worded identically at both levels.
    expect(PAPER1_CRITERIA.SL[1].bands).toEqual(PAPER1_CRITERIA.HL[1].bands);
    expect(PAPER1_CRITERIA.SL[2].bands).toEqual(PAPER1_CRITERIA.HL[2].bands);
    expect(ORAL_CRITERIA.SL[2].bands).toEqual(ORAL_CRITERIA.HL[2].bands);
    expect(ORAL_CRITERIA.SL[3].bands).toEqual(ORAL_CRITERIA.HL[3].bands);
  });

  it('every oral criterion A band mentions pronunciation and intonation; Paper 1 criterion A never does', () => {
    for (const level of LEVELS) {
      for (const band of ORAL_CRITERIA[level][0].bands.slice(1)) {
        expect(band.descriptor.some((line) => line.startsWith('Pronunciation and intonation'))).toBe(true);
      }
      for (const band of PAPER1_CRITERIA[level][0].bands) {
        expect(band.descriptor.join(' ')).not.toMatch(/pronunciation/i);
      }
    }
  });

  it('bandForMark finds the band for whole marks only', () => {
    const paper1A = PAPER1_CRITERIA.SL[0];
    expect(bandForMark(paper1A, 0)).toMatchObject({ min: 0, max: 0 });
    expect(bandForMark(paper1A, 8)).toMatchObject({ min: 7, max: 9 });
    expect(bandForMark(paper1A, 12)).toMatchObject({ min: 10, max: 12 });
    expect(bandForMark(paper1A, 13)).toBeNull();
    expect(bandForMark(paper1A, -1)).toBeNull();
    expect(bandForMark(paper1A, 7.5)).toBeNull();
  });
});
