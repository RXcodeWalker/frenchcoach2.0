import type { GrammarCategory } from './types';

export const GRAMMAR_CATEGORIES: readonly GrammarCategory[] = [
  {
    id: 'articles-nouns',
    title: 'Articles, Gender & Nouns',
    frTitle: 'Articles, genre et noms',
    description:
      'Master le, la, un, une, du, noun gender patterns, plurals, and quantity expressions without guessing.',
  },
  {
    id: 'adjectives-pronouns',
    title: 'Adjectives & Pronouns',
    frTitle: 'Adjectifs et pronoms',
    description:
      'Agreement, BAGS placement, possessives, comparatives, object pronouns (le, lui, y, en), and relative clauses.',
  },
  {
    id: 'present-tense',
    title: 'Present Tense & Core Verbs',
    frTitle: 'Présent et verbes essentiels',
    description:
      'Regular -er, -ir, -re verbs, essential irregulars, modal verbs, reflexive routines, and imperatives.',
  },
  {
    id: 'past-tenses',
    title: 'Past Tenses',
    frTitle: 'Les temps du passé',
    description:
      'Passé composé with avoir and être, agreement rules, imparfait descriptions, venir de, and plus-que-parfait.',
  },
  {
    id: 'future-conditional-subjunctive',
    title: 'Future, Conditional & Subjunctive',
    frTitle: 'Futur, conditionnel et subjonctif',
    description:
      'Express plans with aller + infinitive or futur simple, polite wishes with the conditional, si-clauses, and B1 subjunctive triggers.',
  },
  {
    id: 'negation-questions-syntax',
    title: 'Negation, Questions & Connectors',
    frTitle: 'Négation, questions et connecteurs',
    description:
      'Build natural negative sentences, ask questions three ways, justify opinions, and link verbs with à or de.',
  },
  {
    id: 'prepositions-time',
    title: 'Prepositions, Time & Idioms',
    frTitle: 'Prépositions, temps et expressions',
    description:
      'Use depuis + present, talk about countries and cities, express obligation with il faut, and master avoir idioms.',
  },
];

export const GRAMMAR_CATEGORY_BY_ID = Object.fromEntries(
  GRAMMAR_CATEGORIES.map((c) => [c.id, c]),
) as Record<GrammarCategory['id'], GrammarCategory>;
