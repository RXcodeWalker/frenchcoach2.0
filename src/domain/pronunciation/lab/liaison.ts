/**
 * Pronunciation Lab — the liaisons a sentence's SPELLING makes compulsory or
 * forbidden (pure; feedback/teaching only, never a mark, no network).
 *
 * `liaisonSpans` answers one question per pair of neighbouring words: does a
 * cited rule (`liaisonRules.ts`, each with its source) say this link MUST be
 * made, or MUST NOT? If not — optional liaisons, a word we can't classify, a
 * proper noun, a number, a pause — it says nothing. Silence is the default
 * and the safe direction: a wrong "must link" is worse than no arc.
 *
 * Forbidden spans are shown only where a learner is tempted to link — the
 * pair is a liaison trigger (or et, hors, vers) meeting a word a rule blocks
 * (h aspiré, onze) — never inferred from "no liaison here".
 */

import {
  COMPULSORY_TRIGGERS,
  F4_TRIGGERS,
  LIAISON_RULES,
  LIAISON_TRIGGERS,
  NON_LINKING_NEXT,
  NOUNABLE_TRIGGERS,
  NOUN_MAKING_PREVIOUS,
  STRESSED_PRONOUN_PREVIOUS,
  VERBAL_NEXT,
  nextWordKind,
  type LiaisonKind,
  type LiaisonRuleId,
} from './liaisonRules';
import { tokenizeSentence, type SentenceToken } from './tokens';

export interface LiaisonSpan {
  kind: LiaisonKind;
  rule: LiaisonRuleId;
  /** Index into `tokenizeSentence(sentence)`; `toToken` is always `fromToken + 1`. */
  fromToken: number;
  toToken: number;
  /** The consonant a compulsory liaison says (z, n); null for a forbidden one. */
  consonant: string | null;
  /** The two words as `wordPlayTexts` / the recorded lexicon spell them. */
  playText: string;
}

const PLAIN_WORD = /^[\p{L}']+$/u;
const STRONG_STRESSED = new Set(['nous', 'vous', 'elles']);

/** Whether only whitespace separates the two words (no comma, dash, quote, full stop between). */
function runsOn(text: string, a: SentenceToken, b: SentenceToken): boolean {
  const gap = text.slice(a.start + a.normOffset + a.norm.length, b.start + b.normOffset);
  return /^\s+$/.test(gap);
}

/** A capital letter mid-sentence: a proper noun, or an acronym. Not claimed. */
function isProperLooking(text: string, b: SentenceToken): boolean {
  const first = text[b.start + b.normOffset];
  return first !== undefined && first !== first.toLowerCase();
}

function ruleOf(word: string): 'C1' | 'C2' | 'C3' | null {
  for (const id of ['C1', 'C2', 'C3'] as const) if (word in COMPULSORY_TRIGGERS[id]) return id;
  return null;
}

/** The compulsory and forbidden liaisons of `sentence`, in reading order. */
export function liaisonSpans(sentence: string): LiaisonSpan[] {
  const text = sentence.normalize('NFC');
  const tokens = tokenizeSentence(text);
  const spans: LiaisonSpan[] = [];

  for (let i = 0; i + 1 < tokens.length; i++) {
    const a = tokens[i];
    const b = tokens[i + 1];
    if (!PLAIN_WORD.test(a.norm) || !PLAIN_WORD.test(b.norm)) continue;
    if (!runsOn(text, a, b) || isProperLooking(text, b)) continue;

    const previous = tokens[i - 1]?.norm ?? null;
    const kind = nextWordKind(b.norm);
    const playText = `${a.norm} ${b.norm}`;
    const make = (rule: LiaisonRuleId, consonant: string | null): void => {
      spans.push({ kind: LIAISON_RULES[rule].kind, rule, fromToken: i, toToken: i + 1, consonant, playText });
    };

    if (a.norm === 'et') {
      if (kind === 'vowel' || kind === 'h-muet' || kind === 'h-aspire') make('F1', null);
      continue;
    }
    if (F4_TRIGGERS.has(a.norm)) {
      if (kind === 'vowel' || kind === 'h-muet') make('F4', null);
      continue;
    }
    const consonant = LIAISON_TRIGGERS[a.norm];
    if (!consonant) continue;
    const rule = ruleOf(a.norm)!;

    // A word that is also a noun/numeral pronoun ("le son est", "les deux ont") does not link.
    if (NOUNABLE_TRIGGERS.has(a.norm)) {
      if (previous && NOUN_MAKING_PREVIOUS.has(previous)) continue;
      if (VERBAL_NEXT.has(b.norm)) continue;
    }
    if (NON_LINKING_NEXT.has(b.norm)) continue;

    if (kind === 'h-aspire') { make('F2', null); continue; }
    if (kind === 'onze') { make('F3', null); continue; }

    // A bare pronoun y links after a pronoun (on y va, nous y allons): OQLF-OBLIG "deux pronoms successifs".
    const linksInto = kind === 'vowel' || kind === 'h-muet' || (rule === 'C2' && b.norm === 'y');
    if (!linksInto) continue;
    // A stressed pronoun after a preposition ("pour nous", "c'est vous") is not pronoun + verb.
    if (STRONG_STRESSED.has(a.norm) && previous && STRESSED_PRONOUN_PREVIOUS.has(previous)) continue;
    make(rule, consonant);
  }
  return spans;
}
