/**
 * Which Language B guide governs a learner's exam (ADR 0019 rule 4, spec `ibdp §2`).
 *
 * IB DP examinations run in a May and a November session. A learner is placed by the session in
 * which they will sit the exam, never by the date they use the app. Rubric data is served only for
 * a `sourced` edition: a 2029 candidate gets `null` from `sourcedEditionForSession`, not 2020 data.
 */

import { doc, guide, unsourced, type SourceRef } from './sources';

export type GuideEditionId = 'LB2020' | 'LB2029';

export type SessionSeries = 'may' | 'november';

export interface ExamSession {
  series: SessionSeries;
  year: number;
}

export interface GuideEdition {
  id: GuideEditionId;
  /** `sourced`: transcribed here with page citations. `announced`: reported, not yet transcribed. */
  status: 'sourced' | 'announced';
  firstAssessment: ExamSession;
  firstAssessmentSource: SourceRef;
  /** Last session this edition governs; `null` when open-ended or not yet known. */
  lastAssessment: ExamSession | null;
  lastAssessmentSource: SourceRef | null;
  /** What is known about how this edition differs from the previous one. */
  changes: readonly string[];
  changesSource: SourceRef | null;
}

export const GUIDE_EDITIONS = [
  {
    id: 'LB2020',
    status: 'sourced',
    firstAssessment: { series: 'may', year: 2020 },
    // Title page and the assessment outlines: "First assessment 2020" (May is the first session of a year).
    firstAssessmentSource: guide(29),
    lastAssessment: { series: 'november', year: 2028 },
    lastAssessmentSource: unsourced('lb2020-last-session'),
    changes: [],
    changesSource: null,
  },
  {
    id: 'LB2029',
    status: 'announced',
    firstAssessment: { series: 'may', year: 2029 },
    // "The new DP language B course will be launched in February 2027 for first teaching in August 2027.
    // First assessment will take place in May 2029."
    firstAssessmentSource: doc('lang-b-updates', 1),
    lastAssessment: null,
    lastAssessmentSource: null,
    changes: [
      'The structure of the enhanced course remains the same as the current course— organized around five prescribed themes.',
      'There are no changes to the assessment model or the assessed components. All aspects of the external assessments (Paper 1 and Paper 2) remain the same as in the current course. For the internal assessment (individual oral), the wording of the second descriptors in level 5-6 of criteria B2 and C have been slightly revised to provide greater clarity and accessibility.',
    ],
    changesSource: doc('lang-b-updates', 2, 'exact', 3),
  },
] as const satisfies readonly GuideEdition[];

/** Orders sessions: May before November within a year. */
export function compareSessions(a: ExamSession, b: ExamSession): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.series === b.series) return 0;
  return a.series === 'may' ? -1 : 1;
}

/** The edition that governs `session`, or `null` for sessions before LB2020's first assessment. */
export function editionForSession(session: ExamSession): GuideEditionId | null {
  for (const edition of GUIDE_EDITIONS) {
    const afterStart = compareSessions(session, edition.firstAssessment) >= 0;
    const beforeEnd = edition.lastAssessment === null || compareSessions(session, edition.lastAssessment) <= 0;
    if (afterStart && beforeEnd) return edition.id;
  }
  return null;
}

/** Like `editionForSession`, but `null` unless that edition's content is transcribed and cited. */
export function sourcedEditionForSession(session: ExamSession): 'LB2020' | null {
  const id = editionForSession(session);
  const edition = GUIDE_EDITIONS.find((entry) => entry.id === id);
  return edition?.status === 'sourced' && edition.id === 'LB2020' ? edition.id : null;
}
