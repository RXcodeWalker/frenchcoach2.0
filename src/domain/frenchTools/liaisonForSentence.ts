/**
 * Public liaison checker — wraps pronunciation lab `liaisonSpans` and cited rules.
 * Only compulsory and forbidden links from liaisonRules.ts are returned; silence is default.
 */

import { liaisonSpans, type LiaisonSpan } from '../pronunciation/lab/liaison';
import { LIAISON_RULES } from '../pronunciation/lab/liaisonRules';

export interface LiaisonPublicRow {
  pair: string;
  kind: 'compulsory' | 'forbidden';
  ruleId: LiaisonSpan['rule'];
  summary: string;
  /** Linking consonant when compulsory; null when forbidden. */
  consonant: string | null;
}

/** Cited compulsory/forbidden links in reading order; no optional liaisons claimed. */
export function liaisonForPublic(sentence: string): LiaisonPublicRow[] {
  return liaisonSpans(sentence).map((span) => ({
    pair: span.playText,
    kind: span.kind,
    ruleId: span.rule,
    summary: LIAISON_RULES[span.rule].summary,
    consonant: span.consonant,
  }));
}