import { buildPrincipal } from './models';
import { IMPERATIVE_SUBJECTS, joinWords, subjectOf, SUBJECT_IDS, type Subject } from './subjects';
import { principalOf } from './verb';
import type { Conjugation, FormId, Principal, Six, SubjectId, TenseId, Verb } from './types';
import { FORMS, PARTICIPLES } from './types';

/**
 * The conjugator: (verb, form, subject) → what to type and how it is said.
 * Pure and synchronous. Everything it needs is in the verb's principal parts
 * (`models.ts`); this file only composes them — the helper verb for compound
 * tenses, agreement of the participle, the reflexive pronoun, elision, the
 * imperative's hyphenated pronoun.
 */

type Simple = 'pres' | 'impf' | 'fut' | 'cond' | 'subj' | 'ps';

const SIMPLE_TENSES: Partial<Record<TenseId, Simple>> = {
  present: 'pres',
  imparfait: 'impf',
  'futur-simple': 'fut',
  conditionnel: 'cond',
  subjonctif: 'subj',
  'passe-simple': 'ps',
};

/** A compound tense is the helper verb in this simple tense + the past participle. */
const COMPOUND_AUX: Partial<Record<TenseId, Simple>> = {
  'passe-compose': 'pres',
  'plus-que-parfait': 'impf',
  'futur-anterieur': 'fut',
  'conditionnel-passe': 'cond',
  'subjonctif-passe': 'subj',
};

const REFLEXIVE: Six = ['me', 'te', 'se', 'nous', 'vous', 'se'];
const IMPERATIVE_PRONOUN = ['toi', 'nous', 'vous'] as const;

let avoirP: Principal | null = null;
let etreP: Principal | null = null;
const helper = (aux: 'avoir' | 'etre'): Principal => {
  if (aux === 'avoir') return (avoirP ??= buildPrincipal('avoir', 'avoir'));
  return (etreP ??= buildPrincipal('être', 'être'));
};

/** Which participle spellings a subject takes, the most natural first: 0 ms, 1 fs, 2 mp, 3 fp. */
function agreementOrder(subject: Subject): readonly number[] {
  switch (subject.id) {
    case 'je':
    case 'tu':
      return [0, 1];
    case 'il':
      return [0];
    case 'elle':
      return [1];
    case 'on':
      return [0, 2, 1, 3];
    case 'nous':
    case 'vous':
      return [2, 3, 0, 1];
    case 'ils':
      return [2];
    case 'elles':
      return [3];
  }
}

function unique(list: readonly string[]): string[] {
  return [...new Set(list)];
}

/** The forms a verb has. The imperative is missing for pouvoir, devoir and the like. */
export function formsFor(verb: Verb): FormId[] {
  const p = principalOf(verb);
  return FORMS.filter(f => {
    if (f === 'imperatif') return !verb.impersonal && p.imp !== null;
    if (f === 'participe-present') return !verb.impersonal && p.prp !== '';
    return true;
  });
}

/** The subjects that can go with a form of this verb (none for a participle). */
export function subjectsFor(verb: Verb, form: FormId): SubjectId[] {
  if ((PARTICIPLES as readonly string[]).includes(form)) return [];
  if (verb.impersonal) return ['il'];
  if (form === 'imperatif') return principalOf(verb).imp ? [...IMPERATIVE_SUBJECTS] : [];
  return [...SUBJECT_IDS];
}

/** The verb part for each accepted variant, primary first. Returns [] when the verb has no such form. */
function answers(verb: Verb, form: FormId, subject: Subject | null): string[] {
  const p = principalOf(verb);
  const slot = subject?.slot ?? 0;
  const hs = verb.hAspire;

  if (form === 'participe-present') {
    if (!p.prp) return [];
    return [verb.reflexive ? joinWords(['se', p.prp], hs) : p.prp];
  }

  if (form === 'participe-passe') {
    const useAgreement = verb.aux !== 'avoir';
    const order = useAgreement && !verb.noAgreement ? [0, 1, 2, 3] : [0];
    return unique(order.map(i => p.pp[i]));
  }

  if (!subject) return [];

  if (form === 'imperatif') {
    const idx = IMPERATIVE_SUBJECTS.indexOf(subject.id);
    if (idx < 0 || !p.imp) return [];
    const forms = unique([p.imp[idx], ...(p.alts?.imp?.[idx] ?? [])]);
    return verb.reflexive ? forms.map(f => `${f}-${IMPERATIVE_PRONOUN[idx]}`) : forms;
  }

  if (verb.impersonal && subject.id !== 'il') return [];

  const simple = SIMPLE_TENSES[form as TenseId];
  if (simple) {
    const forms = unique([p[simple][slot], ...(p.alts?.[simple]?.[slot] ?? [])]);
    return forms.map(f => (verb.reflexive ? joinWords([REFLEXIVE[slot], f], hs) : f));
  }

  const auxTense = COMPOUND_AUX[form as TenseId];
  if (auxTense) {
    const auxes: ('avoir' | 'etre')[] = verb.aux === 'both' ? ['etre', 'avoir'] : [verb.aux];
    const out: string[] = [];
    for (const aux of auxes) {
      const helperForm = helper(aux)[auxTense][slot];
      const order = aux === 'avoir' || verb.noAgreement ? [0] : agreementOrder(subject);
      for (const i of order) {
        const words = [...(verb.reflexive ? [REFLEXIVE[slot]] : []), helperForm, p.pp[i]];
        out.push(joinWords(words, false));
      }
    }
    return unique(out);
  }

  if (form === 'futur-proche') {
    const words = [buildAller().pres[slot], ...(verb.reflexive ? [REFLEXIVE[slot]] : []), verb.bare];
    return [joinWords(words, hs)];
  }

  return [];
}

let allerP: Principal | null = null;
function buildAller(): Principal {
  return (allerP ??= buildPrincipal('aller', 'aller'));
}

/** What a learner is asked for and shown: null when the verb has no such form for that subject. */
export function conjugate(verb: Verb, form: FormId, subjectId: SubjectId | null): Conjugation | null {
  const participle = (PARTICIPLES as readonly string[]).includes(form);
  const subject = participle || !subjectId ? null : subjectOf(subjectId);
  if (!participle && !subject) return null;
  const list = answers(verb, form, subject);
  if (list.length === 0) return null;
  const [answer, ...alts] = list;

  let phrase = answer;
  if (subject && form !== 'imperatif') {
    const lead = form === 'subjonctif' || form === 'subjonctif-passe' ? ['que', subject.text] : [subject.text];
    phrase = joinWords([...lead, ...answer.split(' ')], verb.hAspire);
  }
  return { form, subject: participle ? null : subject!.id, answer, alts, phrase };
}

/** Every subject's conjugation of one form: a row of a table. */
export function conjugateAll(verb: Verb, form: FormId): Conjugation[] {
  if ((PARTICIPLES as readonly string[]).includes(form)) {
    const c = conjugate(verb, form, null);
    return c ? [c] : [];
  }
  return subjectsFor(verb, form).flatMap(s => {
    const c = conjugate(verb, form, s);
    return c ? [c] : [];
  });
}
