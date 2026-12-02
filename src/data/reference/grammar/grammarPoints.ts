import { ARTICLES_NOUNS_POINTS } from './articlesNouns';
import { ADJECTIVES_PRONOUNS_POINTS } from './adjectivesPronouns';
import { PRESENT_TENSE_POINTS } from './presentTense';
import { PAST_TENSES_POINTS } from './pastTenses';
import { FUTURE_CONDITIONAL_SUBJUNCTIVE_POINTS } from './futureConditionalSubjunctive';
import { NEGATION_QUESTIONS_SYNTAX_POINTS } from './negationQuestionsSyntax';
import { PREPOSITIONS_TIME_POINTS } from './prepositionsTime';
import { B1_B2_PAST_FUTURE_MOODS_POINTS } from './b1b2PastFutureMoods';
import { B1_B2_PRONOUNS_MODIFIERS_POINTS } from './b1b2PronounsModifiers';
import { B1_B2_SYNTAX_VERBS_NUANCE_POINTS } from './b1b2SyntaxVerbsNuance';
import type { GrammarCategoryId, GrammarPoint } from './types';

export const HUB_PATH = '/grammar' as const;

export function grammarPath(slug: string): string {
  return `${HUB_PATH}/${slug}`;
}

export const GRAMMAR_POINTS: readonly GrammarPoint[] = [
  ...ARTICLES_NOUNS_POINTS,
  ...ADJECTIVES_PRONOUNS_POINTS,
  ...PRESENT_TENSE_POINTS,
  ...PAST_TENSES_POINTS,
  ...FUTURE_CONDITIONAL_SUBJUNCTIVE_POINTS,
  ...NEGATION_QUESTIONS_SYNTAX_POINTS,
  ...PREPOSITIONS_TIME_POINTS,
  ...B1_B2_PAST_FUTURE_MOODS_POINTS,
  ...B1_B2_PRONOUNS_MODIFIERS_POINTS,
  ...B1_B2_SYNTAX_VERBS_NUANCE_POINTS,
];

export const LEAF_PATHS: readonly string[] = GRAMMAR_POINTS.map((p) => grammarPath(p.slug));

const BY_SLUG = new Map<string, GrammarPoint>(GRAMMAR_POINTS.map((p) => [p.slug, p]));

export function getGrammarPoint(slug: string): GrammarPoint | undefined {
  return BY_SLUG.get(slug);
}

export function getGrammarPointsByCategory(category: GrammarCategoryId): readonly GrammarPoint[] {
  return GRAMMAR_POINTS.filter((p) => p.category === category);
}
