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
    classification: 'inferred',
    evidence: [
      'The IB "Language B updates" page (last updated 02 April 2026) gives the new course\'s first assessment as May 2029. It does not say whether November 2028 is the last LB2020 session or how resits across the change are handled.',
    ],
    resolvedBy: 'The IB "Language B updates" page or the revised guide\'s transition note.',
  },
  {
    id: 'paper2-reading-format',
    statement: 'The reading section\'s item formats, and whether HL reading includes a literary text, are not known.',
    classification: 'unsupported',
    evidence: [
      'Guide pp.29–32 give only the reading section\'s time (1 h), marks (40) and three written texts, marked with markschemes. The owner-supplied May 2025 papers are listening only.',
    ],
    resolvedBy: 'A French B Paper 2 reading comprehension paper and its markscheme (SL and HL).',
  },

  {
    id: 'paper1-word-range-enforcement',
    statement:
      'What happens to a Paper 1 response shorter or longer than the word range is not known (the guide states the range only).',
    classification: 'unsupported',
    evidence: ['Guide pp.29–31 and 36 state the ranges (250–400 SL, 450–600 HL) and nothing about penalties.'],
    resolvedBy: 'A Paper 1 markscheme or a French B subject report.',
  },
  {
    id: 'grade-boundaries',
    statement:
      'How component marks become an IB grade (1–7). Boundaries are set for each examination session and are not in the guide.',
    classification: 'unsupported',
    evidence: ['The guide gives component weights (pp.29–30) but no grade boundaries.'],
    resolvedBy: 'The IB grade boundaries document for the specific session (programme resource centre).',
  },
  {
    id: 'lb2020-latest-update',
    statement: 'The May 2019 update is the latest version of the LB2020 guide.',
    classification: 'inferred',
    evidence: [
      'The copy transcribed here reads "Published February 2018 / Updated May 2019"; no later update was found by search (2026-12-02).',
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
