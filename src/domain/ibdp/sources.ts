/**
 * Source citations for the IB DP French B module (ADR 0019, spec `ibdp §2`).
 *
 * Primary source: International Baccalaureate Organization, *Language B guide*, Diploma Programme,
 * first assessment 2020, published February 2018, updated May 2019 and August 2021 (edition `LB2020`).
 * The August 2021 update changed only the SL oral's target-culture requirement (pp.40, 44) and bullet
 * glyphs on p.24; everything else is word-for-word the May 2019 text. One guide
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
  /** Whether a later update than August 2021 exists has not been checked against the IB's own site. */
  latestVersion: SourceRef;
}

export const LB2020_GUIDE: GuideDocument = {
  edition: 'LB2020',
  title: 'Language B guide',
  programme: 'Diploma Programme',
  firstAssessment: 'First assessment 2020',
  published: 'Published February 2018',
  updated: 'Updated May 2019, August 2021',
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

/**
 * Other IB documents, read from copies the owner supplied (kept outside both repositories).
 * The May 2025 papers and markscheme carry a licence that forbids use by app developers: only
 * FORMAT FACTS are taken from them (timings, item types, marking rules, paraphrased) — never a
 * passage, question, answer or transcript. Spec `ibdp §6`.
 */
export const IB_DOCUMENTS = {
  'lang-b-updates': {
    title: 'Language B updates (ibo.org, university admission / curriculum updates)',
    date: 'Last updated: 02 April 2026',
  },
  'lang-b-overview-fr': {
    title: 'Aperçu du cours du Programme du diplôme — Langue B, première évaluation en 2020 (2 pages)',
    date: '© International Baccalaureate Organization 2018',
  },
  'french-b-sl-p2-listening-m25': {
    title: 'French B SL Paper 2 Listening comprehension, 21 May 2025 (2225-2302), published by the IB as a sample',
    date: '© International Baccalaureate Organization 2025',
  },
  'french-b-hl-p2-listening-m25': {
    title: 'French B HL Paper 2 Listening comprehension, May 2025 (2225-2289), published by the IB as a sample',
    date: '© International Baccalaureate Organization 2025',
  },
  'french-b-sl-p2-listening-m25-ms': {
    title: 'French B SL Paper 2 Listening comprehension markscheme, May 2025 (2225-2302M)',
    date: '© International Baccalaureate Organization 2025',
  },
  // IB coordinator documents, read from third-party mirrors (the IB distributes them to schools via IBIS).
  'boundaries-m2024-languages': {
    title: 'MAY 2024 Grade boundaries for Diploma programme coordinators (languages excerpt, 8 pages)',
    date: 'Mirror: philpot.education/pluginfile.php/2309/mod_hsuforum/attachment/745/Boundaries May 2024 Languages.pdf',
  },
  'boundaries-m2025': {
    title: 'MAY 2025 Grade boundaries for Diploma programme coordinators (103 pages)',
    date: 'Mirror: brilliantlearning.in/wp-content/uploads/2024/05/May-2025-Grade-Boundaries.pdf',
  },
  'boundaries-n2025': {
    title: 'NOVEMBER 2025 Grade boundaries (overall only, 36 pages)',
    date: 'Mirror: brilliantlearning.in/wp-content/uploads/2026/01/N2025-Grade-boundaries.pdf',
  },
} as const;

export type IbDocumentId = keyof typeof IB_DOCUMENTS;

/** A citation of another IB document by PDF page. `exact` = verbatim (only from documents without the app-developer clause). */
export interface DocumentSource {
  kind: 'document';
  document: IbDocumentId;
  /** PDF page (these documents have no printed page numbers). */
  page: number;
  pageEnd?: number;
  classification: SourceClassification;
}

export type SourceRef = GuideSource | DocumentSource | UnsourcedSource;

export function doc(
  document: IbDocumentId,
  page: number,
  classification: SourceClassification = 'exact',
  pageEnd?: number,
): DocumentSource {
  return pageEnd === undefined
    ? { kind: 'document', document, page, classification }
    : { kind: 'document', document, page, pageEnd, classification };
}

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
