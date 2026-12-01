import { ruleOf } from '../../data/genderDetective';
import type { Gender, Noun, Rule, Strength } from '../../data/genderDetective';
import { breaksRule, matchedEnding } from '../../domain/gender/rules';
import { phraseOf, type Attempt } from './engine';

/**
 * What the learner is told once a question is answered: the word with its
 * article, the rule that applies and how far to trust it, and — when the word
 * breaks its rule — that it does. Plain strings only, so it is easy to test and
 * to read aloud.
 */

export const genderName = (g: Gender): string => (g === 'm' ? 'masculine' : 'feminine');

export const STRENGTH_LABEL: Record<Strength, string> = {
  solid: 'Solid rule',
  good: 'Good rule',
  rough: 'Rule of thumb',
  mixed: 'Doesn’t decide',
};

/** One sentence on how much a rule can be trusted. The grading is a teaching device written for this app (UNVALIDATED). */
export const STRENGTH_NOTE: Record<Strength, string> = {
  solid: 'A solid rule: no common exceptions.',
  good: 'A good rule, with a few exceptions worth learning by name.',
  rough: 'A rule of thumb: expect exceptions.',
  mixed: 'This ending does not decide the gender.',
};

export interface Reveal {
  correct: boolean;
  /** The word with its article: "un voyage", or "au Japon". */
  phrase: string;
  /** The answer in words: "masculine". */
  answerLine: string;
  /** What the rule says about this word. */
  ruleLine: string;
  /** The word broke its rule. */
  exception: boolean;
  /** The ending to underline in the word. */
  ending?: string;
  /** Extra sentence: why this word is as it is. */
  why?: string;
  /** The rule's full tip, shown after the answer. */
  tip?: string;
  rule?: Rule;
  /** For a rule-breaker: the three that follow the rule, with their articles. */
  followers?: string[];
}

const nounIs = (n: Noun) => `${n.fr} is ${genderName(n.gender)}`;

function ruleLine(noun: Noun, rule: Rule | undefined): string {
  if (!rule) return 'No rule decides this one: learn it together with its article.';
  if (rule.gender === null) return `${rule.label} does not decide the gender, so this one has to be learned.`;
  const ending = rule.kind === 'ending' ? `Ends in ${matchedEnding(noun.fr, rule) ? `-${matchedEnding(noun.fr, rule)}` : rule.label}` : rule.label;
  if (breaksRule(noun)) return `Exception! ${ending}, which is usually ${genderName(rule.gender)}, but ${nounIs(noun)}.`;
  return `${ending}: ${genderName(rule.gender)}. ${STRENGTH_NOTE[rule.strength]}`;
}

export function revealFor(a: Attempt): Reveal {
  const q = a.question;
  if (q.kind === 'twin') {
    const { twin } = q;
    return {
      correct: a.correct,
      phrase: `${q.gender === 'm' ? 'un' : 'une'} ${twin.fr}`,
      answerLine: `${genderName(q.gender)}: ${q.gender === 'm' ? twin.m : twin.f}`,
      ruleLine: `Same spelling, two meanings. Masculine: ${twin.m}. Feminine: ${twin.f}.`,
      exception: false,
    };
  }
  if (q.kind === 'breaker') {
    const odd = q.options.find(n => n.id === q.odd) as Noun;
    return {
      correct: a.correct,
      phrase: phraseOf(odd),
      answerLine: `${odd.fr} is the exception: ${genderName(odd.gender)}`,
      ruleLine: ruleLine(odd, q.rule),
      exception: true,
      ending: q.rule.kind === 'ending' ? matchedEnding(odd.fr, q.rule) : undefined,
      why: odd.why,
      tip: q.rule.tip,
      rule: q.rule,
      followers: q.options.filter(n => n.id !== q.odd).map(phraseOf),
    };
  }
  const { noun } = q;
  const rule = ruleOf(noun);
  return {
    correct: a.correct,
    phrase: phraseOf(noun),
    answerLine: nounIs(noun),
    ruleLine: ruleLine(noun, rule),
    exception: breaksRule(noun),
    ending: rule?.kind === 'ending' ? matchedEnding(noun.fr, rule) : undefined,
    why: noun.why,
    tip: rule?.tip,
    rule,
  };
}

/** The rule line for a breaker prompt, without giving the exception away. */
export function breakerPrompt(rule: Rule): { headline: string; question: string } {
  const expected = genderName(rule.gender ?? 'm');
  const headline = rule.kind === 'ending' ? `All four end in ${rule.label}.` : `All four are ${rule.label.toLowerCase()}.`;
  return { headline, question: `You would expect ${expected}. Which one is the odd one out?` };
}

/** Splits a word so the ending can be underlined. */
export function splitEnding(word: string, ending?: string): { stem: string; ending: string } {
  if (!ending) return { stem: word, ending: '' };
  const lower = word.toLowerCase().normalize('NFC');
  const end = ending.normalize('NFC');
  if (!lower.endsWith(end)) return { stem: word, ending: '' };
  const cut = word.length - end.length;
  return { stem: word.slice(0, cut), ending: word.slice(cut) };
}
