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
    id: 'french-b-sl-and-hl',
    statement: 'French B is offered at both SL and HL.',
    classification: 'secondary',
    evidence: [
      'Guide p.6: "Most language B subjects are available at both SL and HL. A list of languages offered at language B SL and HL is released each year in the Diploma Programme Assessment procedures."',
      'IB publishes separate French B SL and HL sample listening papers (ibo.org, seen as search results 2026-12-02).',
    ],
    resolvedBy: 'Diploma Programme Assessment procedures for the learner\'s exam year (language availability list).',
  },
  {
    id: 'theme-names-fr',
    statement:
      'The five themes are named in French: Identités, Expériences, Ingéniosité humaine, Organisation sociale, Partage de la planète.',
    classification: 'secondary',
    evidence: [
      'The IB publishes a French edition of the guide (ibo.org, lang-b-2018-fr.pdf); search summaries of it and several French B teaching resources give these names (2026-12-02). The PDF itself could not be opened from this environment.',
    ],
    resolvedBy: 'Guide de langue B (French edition of the LB2020 guide), "Contenu du programme".',
  },
  {
    id: 'lb2020-last-session',
    statement: 'The LB2020 guide governs every session up to and including November 2028.',
    classification: 'inferred',
    evidence: [
      'Follows from the revised course\'s reported first assessment in May 2029 (see lb2029-timeline). Resit and transition rules for candidates crossing the change are not known.',
    ],
    resolvedBy: 'The IB "Language B updates" page or the revised guide\'s transition note.',
  },
  {
    id: 'lb2029-timeline',
    statement:
      'A revised Language B course is published in February 2027, first taught in August 2027 and first assessed in May 2029.',
    classification: 'secondary',
    evidence: [
      'Search summary of ibo.org "Language B updates" (university-admission/latest-curriculum-updates/language-b-updates), 2026-12-02; the page itself returned 403 to this environment.',
      'Same dates reported by revisiondojo.com and iblieve.org (2026-12-02).',
    ],
    resolvedBy: 'The IB "Language B updates" page and the revised Language B guide (expected February 2027).',
  },
  {
    id: 'lb2029-changes',
    statement:
      'The revised course keeps the five themes and the assessment model (Paper 1, Paper 2, individual oral; 25/50/25); reported changes are clearer wording, links to the IB language tenets, and revised wording of the individual oral\'s top descriptors for criteria B2 and C.',
    classification: 'secondary',
    evidence: [
      'Search summary of the IB "Language B updates" page: structure "remains the same as the current course" (2026-12-02).',
      'iblieve.org and revisiondojo.com: no change to components; IO B2 and C top-band wording adjusted (2026-12-02).',
    ],
    resolvedBy: 'The revised Language B guide (first assessment 2029).',
  },
  {
    id: 'paper2-audio-conduct',
    statement:
      'In Paper 2 listening, each audio text is played twice, with a pause before the repeat and reading time before each text.',
    classification: 'secondary',
    evidence: [
      'Search summary of the IB French B SL sample listening paper and a 2025 French B SL paper: "each audio text will be played twice", a two-minute pause before the repeat, four minutes\' reading at the start of each text (2026-12-02). The papers themselves were not opened.',
    ],
    resolvedBy: 'The IB French B sample listening comprehension papers (SL and HL), public on ibo.org.',
  },
  {
    id: 'paper2-item-types',
    statement:
      'Paper 2 items are objective comprehension items marked with a markscheme (for example multiple choice, short answers, gap-fill).',
    classification: 'secondary',
    evidence: [
      'Guide p.31: "For paper 2, there are markschemes." Item types come only from search summaries of French B sample and past papers (2026-12-02).',
    ],
    resolvedBy: 'IB French B specimen papers and markschemes (programme resource centre or the public sample papers on ibo.org).',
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
