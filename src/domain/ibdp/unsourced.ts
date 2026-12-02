/**
 * Everything the IB DP French B module relies on that the LB2020 guide does not state.
 *
 * `secondary`   — reported by sources other than the guide (an IB page we could not open, a
 *                 published paper seen only through a search summary, a revision site).
 * `inferred`    — reasoned from sourced facts; plausible, not stated anywhere we have read.
 * `unsupported` — no source at all; the app must not act as if it were known.
 *
 * `__tests__/sources.test.ts` freezes this list's ids. Resolving an item means replacing its
 * uses with a `guide(page)` citation (or a citation of the new document) and deleting the entry.
 */

export type UnsourcedClassification = 'secondary' | 'inferred' | 'unsupported';

export interface UnsourcedItem {
  id: string;
  statement: string;
  classification: UnsourcedClassification;
  /** What was actually seen, with where. Never more than was seen. */
  evidence: readonly string[];
  /** The document that would settle it. */
  resolvedBy: string;
}

export const UNSOURCED = [
  {
    id: 'lb2020-last-session',
    statement: 'The LB2020 guide governs every session up to and including November 2028.',
    classification: 'secondary',
    evidence: [
      'The IB "Language B updates" page (02 April 2026) gives the new course\'s first assessment as May 2029 but names no last session for the old one.',
      'Gemini Deep Research report (2026-12-02): third-party trackers (myibsource.com, revisiondojo.com) name November 2028 as the last sitting; the IB "Retaking examinations" page (ibo.org, 19 February 2026) is reported to say a candidate retaking after a curriculum change follows the new curriculum. Neither IB page was readable from this environment.',
    ],
    resolvedBy: 'The IB "Retaking examinations" page or DP Assessment procedures, read directly.',
  },
  {
    id: 'paper2-reading-format',
    statement:
      'French B reading item formats and whether HL reading always includes a literary text are not confirmed for French B.',
    classification: 'secondary',
    evidence: [
      'Guide pp.29–32 give only the reading section\'s time (1 h), marks (40) and three written texts, marked with markschemes.',
      'Gemini Deep Research report (2026-12-02), citing the IB Instructions for examiners 2026 (Language B, all languages; not readable here): reading items include short answers, true/false with a justification quoted from the text, word/phrase referencing, sentence completion, choosing true statements and multiple choice. A May 2024 English B HL subject report (third-party mirror) mentions a literary Text C.',
    ],
    resolvedBy: 'A French B Paper 2 reading paper and markscheme (SL and HL), or the Instructions for examiners read directly.',
  },
  {
    id: 'examiner-instructions-2026',
    statement:
      'Rules the IB gives Language B examiners beyond the guide (word limits, oral notes, Paper 2 marking), as quoted by a secondary report.',
    classification: 'secondary',
    evidence: [
      'Gemini Deep Research report (2026-12-02) quoting the IB Instructions for examiners 2026, Language B section (ibpublishing.ibo.org, EX_instructions_2026_e part 9; returned 403 here). Not verified.',
    ],
    resolvedBy: 'The owner saves that ibpublishing.ibo.org page as PDF; quotes then move to doc(...) citations.',
  },
  {
    id: 'final-mark-formula',
    statement:
      'The 0–100 "FINAL" scale in the grade-boundary tables is each component\'s mark as a share of its maximum, times its weight (25/25/25/25), summed and rounded.',
    classification: 'inferred',
    evidence: [
      'The coordinator tables give FINAL boundaries out of 100 and the guide gives weights of 25% per component (pp.29–30); the exact rounding is not stated anywhere read.',
    ],
    resolvedBy: 'DP Assessment procedures (how the final mark is calculated).',
  },
  {
    id: 'lb2020-latest-update',
    statement: 'The August 2021 update is the latest version of the LB2020 guide.',
    classification: 'secondary',
    evidence: [
      'A school-hosted copy of the guide (miinaharma.ee, PDF created July 2021) reads "Published February 2018 / Updated May 2019, August 2021"; it is the copy transcribed here.',
      'Gemini Deep Research report (2026-12-02): the IB Instructions for examiners 2026 cite "published February 2018, updated August 2021". Not verified (403).',
    ],
    resolvedBy: 'The Language B subject page on the IB programme resource centre (resources.ibo.org).',
  },
] as const satisfies readonly UnsourcedItem[];

export type UnsourcedId = (typeof UNSOURCED)[number]['id'];

export const UNSOURCED_IDS: readonly UnsourcedId[] = UNSOURCED.map((item) => item.id);

export function unsourcedItem(id: UnsourcedId): UnsourcedItem {
  const item = UNSOURCED.find((entry) => entry.id === id);
  if (!item) throw new Error(`Unknown unsourced id: ${id}`);
  return item;
}
