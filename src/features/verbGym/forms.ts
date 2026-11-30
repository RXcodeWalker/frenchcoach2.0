import { joinWords, subjectOf } from '../../domain/conjugation/subjects';
import type { FormId, Level, SubjectId, TenseId } from '../../domain/conjugation/types';
import { LEVELS } from '../../domain/conjugation/types';

/**
 * What each form is called and when a learner meets it. Names are the ones a
 * French textbook uses, with the English a learner knows them by. The level a
 * tense joins at is a teaching order, not a published syllabus: UNVALIDATED.
 */

export interface FormInfo {
  id: FormId;
  fr: string;
  en: string;
  /** One line: what it says. */
  idea: string;
  /** One line: how it is built. */
  recipe: string;
  /** The level at which the form joins the default set. */
  level: Level;
}

export const FORM_INFO: Record<FormId, FormInfo> = {
  present: {
    id: 'present', fr: 'Présent', en: 'Present', level: 'A1',
    idea: 'What is true now, or happens regularly.',
    recipe: 'Stem + the endings of its group (-e, -es, -e, -ons, -ez, -ent for -er verbs).',
  },
  'passe-compose': {
    id: 'passe-compose', fr: 'Passé composé', en: 'Perfect', level: 'A1',
    idea: 'A finished event: what happened.',
    recipe: 'avoir (or être) in the present + the past participle.',
  },
  'futur-proche': {
    id: 'futur-proche', fr: 'Futur proche', en: 'Near future', level: 'A1',
    idea: 'What is about to happen, or is planned.',
    recipe: 'aller in the present + the infinitive.',
  },
  imperatif: {
    id: 'imperatif', fr: 'Impératif', en: 'Imperative', level: 'A1',
    idea: 'An order, an instruction or a suggestion.',
    recipe: 'The present of tu, nous, vous without the pronoun (and no -s for tu with -er verbs).',
  },
  imparfait: {
    id: 'imparfait', fr: 'Imparfait', en: 'Imperfect', level: 'A2',
    idea: 'How things used to be, or were going on.',
    recipe: 'The nous stem of the present, without -ons, + -ais, -ais, -ait, -ions, -iez, -aient.',
  },
  'futur-simple': {
    id: 'futur-simple', fr: 'Futur simple', en: 'Future', level: 'A2',
    idea: 'What will happen.',
    recipe: 'The infinitive (or the irregular future stem) + -ai, -as, -a, -ons, -ez, -ont.',
  },
  'participe-passe': {
    id: 'participe-passe', fr: 'Participe passé', en: 'Past participle', level: 'A2',
    idea: 'The form after avoir or être.',
    recipe: '-é for -er verbs, -i for -ir verbs, -u for -re verbs; many irregulars (pris, fait, eu).',
  },
  conditionnel: {
    id: 'conditionnel', fr: 'Conditionnel présent', en: 'Conditional', level: 'B1',
    idea: 'What would happen; a polite request.',
    recipe: 'The future stem + -ais, -ais, -ait, -ions, -iez, -aient.',
  },
  'plus-que-parfait': {
    id: 'plus-que-parfait', fr: 'Plus-que-parfait', en: 'Pluperfect', level: 'B1',
    idea: 'What had already happened before another moment in the past.',
    recipe: 'avoir (or être) in the imparfait + the past participle.',
  },
  subjonctif: {
    id: 'subjonctif', fr: 'Subjonctif présent', en: 'Present subjunctive', level: 'B1',
    idea: 'After il faut que, vouloir que, bien que… (wishes, doubts, necessity).',
    recipe: 'The ils stem of the present + -e, -es, -e, -ions, -iez, -ent (a few verbs are irregular).',
  },
  'participe-present': {
    id: 'participe-present', fr: 'Participe présent', en: 'Present participle', level: 'B1',
    idea: 'Doing something at the same time: en marchant.',
    recipe: 'The nous stem of the present, without -ons, + -ant (three exceptions: étant, ayant, sachant).',
  },
  'futur-anterieur': {
    id: 'futur-anterieur', fr: 'Futur antérieur', en: 'Future perfect', level: 'B2',
    idea: 'What will already have happened by a future moment.',
    recipe: 'avoir (or être) in the futur simple + the past participle.',
  },
  'conditionnel-passe': {
    id: 'conditionnel-passe', fr: 'Conditionnel passé', en: 'Conditional perfect', level: 'B2',
    idea: 'What would have happened (but did not).',
    recipe: 'avoir (or être) in the conditionnel + the past participle.',
  },
  'subjonctif-passe': {
    id: 'subjonctif-passe', fr: 'Subjonctif passé', en: 'Perfect subjunctive', level: 'B2',
    idea: 'A subjunctive about something already finished.',
    recipe: 'avoir (or être) in the subjonctif présent + the past participle.',
  },
  'passe-simple': {
    id: 'passe-simple', fr: 'Passé simple', en: 'Past historic', level: 'B2',
    idea: 'The past of stories and novels. You read it; you rarely write or say it.',
    recipe: '-ai, -as, -a, -âmes, -âtes, -èrent for -er verbs; -is, -it… -us, -ut… -ins, -int… for the rest.',
  },
};

/** The order forms are listed in: the common ones first. */
export const FORM_ORDER: readonly FormId[] = [
  'present', 'passe-compose', 'futur-proche', 'imperatif', 'imparfait', 'futur-simple', 'participe-passe',
  'conditionnel', 'plus-que-parfait', 'subjonctif', 'participe-present',
  'futur-anterieur', 'conditionnel-passe', 'subjonctif-passe', 'passe-simple',
];

const LEVEL_RANK: Record<Level, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };

/** The forms that make up a level: everything that joins at it or earlier. */
export function formsForLevel(level: Level): FormId[] {
  return FORM_ORDER.filter(f => LEVEL_RANK[FORM_INFO[f].level] <= LEVEL_RANK[level]);
}

/** Forms added at exactly this level (what is new). */
export function newFormsAt(level: Level): FormId[] {
  return FORM_ORDER.filter(f => FORM_INFO[f].level === level);
}

export const FORM_PRESETS: { id: string; label: string; forms: FormId[] }[] = [
  { id: 'now', label: 'Now', forms: ['present', 'futur-proche', 'imperatif'] },
  { id: 'past', label: 'Past', forms: ['passe-compose', 'imparfait', 'plus-que-parfait'] },
  { id: 'future', label: 'Future', forms: ['futur-proche', 'futur-simple', 'conditionnel'] },
  { id: 'subj', label: 'Subjunctive', forms: ['subjonctif', 'subjonctif-passe'] },
];

export function levelsUpTo(level: Level): Level[] {
  return LEVELS.filter(l => LEVEL_RANK[l] <= LEVEL_RANK[level]);
}

export const isTense = (f: FormId): f is TenseId => f !== 'participe-passe' && f !== 'participe-present';
export const hasSubject = isTense;

/**
 * The words that stand before the blank in a prompt: "je", "qu'il" (subjunctive),
 * "tu" (an imperative shows only the person, in brackets, elsewhere).
 */
export function promptSubject(form: FormId, subject: SubjectId | null): string {
  if (!subject) return '';
  const text = subjectOf(subject).text;
  if (form === 'subjonctif' || form === 'subjonctif-passe') return joinWords(['que', text]);
  return text;
}
