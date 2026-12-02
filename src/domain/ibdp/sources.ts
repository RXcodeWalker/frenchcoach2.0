/**
 * Source citations for the IB DP French B module (ADR 0019, spec `ibdp §2`).
 *
 * Primary source: International Baccalaureate Organization, *Language B guide*, Diploma Programme,
 * first assessment 2020, published February 2018, updated May 2019 (edition `LB2020`). One guide
 * covers every Language B language, French included. Page numbers are the guide's PRINTED page
 * numbers (1–69), not PDF page indices.
 *
 * Rule: inside an object whose `source` is a `guide(...)` citation with classification `exact`,
 * every string is a verbatim quote from the cited page(s) — except `id` keys and keys whose name
 * starts with `app` (app-authored labels and notes). `npm run ibdp:verify-guide -- <guide.pdf>`
 * checks that rule against a local copy of the guide.
 */

import type { UnsourcedId } from './unsourced';

export type SourceClassification = 'exact' | 'paraphrase' | 'inferred';

export interface GuideDocument {
  edition: 'LB2020';
  title: string;
  programme: string;
  firstAssessment: string;
  published: string;
  updated: string;
  publisher: string;
  /** Printed page range of the body (introduction to bibliography). */
  pages: readonly [number, number];
  /** Whether a later update of this guide exists has not been checked against the IB's own site. */
  latestVersion: SourceRef;
}

export const LB2020_GUIDE: GuideDocument = {
  edition: 'LB2020',
  title: 'Language B guide',
  programme: 'Diploma Programme',
  firstAssessment: 'First assessment 2020',
  published: 'Published February 2018',
  updated: 'Updated May 2019',
  publisher: 'International Baccalaureate Organization',
  pages: [1, 69],
  latestVersion: { kind: 'unsourced', id: 'lb2020-latest-update' },
};

/** A citation of the LB2020 guide by printed page. */
export interface GuideSource {
  kind: 'guide';
  edition: 'LB2020';
  page: number;
  /** Last page when a quote or table runs across pages. */
  pageEnd?: number;
  classification: SourceClassification;
}

/** A value the guide does not state; the entry in `unsourced.ts` says what would resolve it. */
export interface UnsourcedSource {
  kind: 'unsourced';
  id: UnsourcedId;
}

export type SourceRef = GuideSource | UnsourcedSource;

/** Verbatim quote from the guide's printed page(s). */
export function guide(page: number, pageEnd?: number): GuideSource {
  return pageEnd === undefined
    ? { kind: 'guide', edition: 'LB2020', page, classification: 'exact' }
    : { kind: 'guide', edition: 'LB2020', page, pageEnd, classification: 'exact' };
}

/** Stated by the guide in other words (a number restated, a table flattened). */
export function guideParaphrase(page: number, pageEnd?: number): GuideSource {
  return { ...guide(page, pageEnd), classification: 'paraphrase' };
}

/** Follows from what the guide states but is not itself stated (e.g. a sum of stated numbers). */
export function guideInferred(page: number, pageEnd?: number): GuideSource {
  return { ...guide(page, pageEnd), classification: 'inferred' };
}

export function unsourced(id: UnsourcedId): UnsourcedSource {
  return { kind: 'unsourced', id };
}
