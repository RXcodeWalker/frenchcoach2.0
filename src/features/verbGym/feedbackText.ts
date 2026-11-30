import { conjugate } from '../../domain/conjugation/conjugate';
import { REGULAR_MODELS, SPELLING_MODELS } from '../../domain/conjugation/models';
import type { FormId, SubjectId, Verb } from '../../domain/conjugation/types';
import { VERBS } from '../../data/verbs';
import { FORM_INFO } from './forms';
import type { Diagnosis, } from './judge';
import type { Outcome } from './game';

/**
 * The words Verb Gym says about an answer. Plain, short and specific: what was
 * wrong, and the one rule that fixes it. No marks, no grades, no praise that
 * isn't earned.
 */

export type Tone = 'perfect' | 'close' | 'miss';

export function headline(outcome: Outcome, bySound: boolean): { text: string; tone: Tone } {
  switch (outcome) {
    case 'correct': return { text: bySound ? 'Right. You said it as it sounds.' : 'Right.', tone: 'perfect' };
    case 'accent': return { text: 'Nearly. Check the accent.', tone: 'close' };
    case 'close': return { text: 'One letter off.', tone: 'close' };
    case 'skipped': return { text: 'No problem. Here it is.', tone: 'miss' };
    case 'wrong': return { text: 'Not quite.', tone: 'miss' };
  }
}

const SUBJECT_TEXT: Record<SubjectId, string> = {
  je: 'je', tu: 'tu', il: 'il', elle: 'elle', on: 'on', nous: 'nous', vous: 'vous', ils: 'ils', elles: 'elles',
};

export function diagnosisLine(d: Diagnosis, ctx: { verb: Verb; form: FormId; subject: SubjectId | null }): string {
  switch (d.kind) {
    case 'other-form': {
      const sameForm = d.form === ctx.form;
      if (sameForm && d.subject) {
        return `“${d.phrase}” is the ${SUBJECT_TEXT[d.subject]} form of the ${FORM_INFO[d.form].en.toLowerCase()}. Here the subject is ${ctx.subject ? SUBJECT_TEXT[ctx.subject] : 'different'}.`;
      }
      return `“${d.phrase}” is the ${FORM_INFO[d.form].fr.toLowerCase()}, and this question asks for the ${FORM_INFO[ctx.form].fr.toLowerCase()}.`;
    }
    case 'wrong-auxiliary':
      return `${ctx.verb.inf} takes ${d.should === 'etre' ? 'être' : 'avoir'} in the compound tenses.`;
    case 'agreement':
      return ctx.verb.aux === 'avoir'
        ? 'After avoir the participle stays as it is here: no -e, no -s.'
        : 'After être the participle agrees with the subject: add -e for a woman or girl, -s for more than one.';
    case 'regularised':
      return `${ctx.verb.inf} is irregular. “${d.regular}” is what a regular verb would do.`;
    case 'no-reflexive':
      return `${ctx.verb.inf} is reflexive: keep the pronoun (me, te, se, nous, vous).`;
    case 'infinitive':
      return 'That is the infinitive. This question needs the conjugated form.';
  }
}

/** One sentence per verb family: the thing to remember. */
export const MODEL_NOTES: Record<string, string> = {
  er: 'A regular -er verb: stem + -e, -es, -e, -ons, -ez, -ent.',
  ger: 'A -ger verb keeps its soft g: it takes an e before a or o (nous mangeons, je mangeais).',
  cer: 'A -cer verb keeps its soft c: ç before a or o (nous commençons, je commençais).',
  eler: 'Verbs like appeler double the l before a silent ending (j’appelle, j’appellerai) but not before -ons or -ez.',
  eter: 'Verbs like jeter double the t before a silent ending (je jette, je jetterai) but not before -ons or -ez.',
  'e-er': 'Verbs like acheter take è before a silent ending (j’achète, j’achèterai) but not before -ons or -ez.',
  'é-er': 'Verbs like préférer change é to è before a silent ending (je préfère) but keep é in the future (je préférerai).',
  'é-ger': 'Like préférer (é becomes è before a silent ending) and like manger (an e before a or o).',
  oyer: 'Verbs in -oyer and -uyer change y to i before a silent ending (je nettoie, je nettoierai).',
  ayer: 'Verbs in -ayer may keep the y or change it to i: je paie and je paye are both right.',
  envoyer: 'Envoyer changes y to i before a silent ending, and its future stem is irregular: j’enverrai.',
  ir: 'A regular -ir verb: -is, -is, -it, -issons, -issez, -issent. The -iss- of the plural comes back in the imparfait and the subjunctive.',
  re: 'A regular -re verb: -s, -s, nothing, -ons, -ez, -ent.',
  partir: 'Verbs like partir drop the last consonant of the stem in the singular: je pars, nous partons.',
  ouvrir: 'Verbs like ouvrir take -er endings in the present (j’ouvre) and a participle in -ert (ouvert).',
  aitre: 'Verbs in -aître take î before t (il connaît), -ss- in the plural, and a participle in -u (connu).',
  indre: 'Verbs in -indre use -gn- in the plural (nous craignons) and end their participle in -t (craint).',
  uire: 'Verbs in -uire add -s- in the plural (nous conduisons) and have a participle in -it (conduit).',
  clure: 'Verbs like conclure have a participle without a consonant ending: conclu, exclu.',
  'être': 'Être is the most irregular verb. It is also the helper for the verbs of movement and every reflexive verb.',
  avoir: 'Avoir is the helper for most verbs in the compound tenses. Its subjunctive (aie, ayons) and participle (eu) are irregular.',
  aller: 'Aller has three present stems (vais/vas/va, all-, vont) and the future stem ir-. It takes être.',
  faire: 'Faire has fais- in the plural of the imparfait, fer- in the future, and fass- in the subjunctive. Vous faites, ils font.',
  dire: 'Dire: vous dites (not disez), participle dit. Its compounds redire and contredire follow it; others, like prédire, say disez.',
  pouvoir: 'Pouvoir: peux/peut, pourr- in the future, puiss- in the subjunctive. It has no imperative.',
  vouloir: 'Vouloir: veux/veut, voudr- in the future, veuill- in the subjunctive and imperative.',
  savoir: 'Savoir: sais, saur- in the future, sach- in the subjunctive, participle présent sachant.',
  devoir: 'Devoir: dois/doit, devr- in the future, participle dû (with a circumflex only in the masculine singular).',
  valoir: 'Valoir: vaux/vaut, vaudr- in the future, vaill- in the singular of the subjunctive.',
  falloir: 'Falloir only exists with il: il faut, il fallait, il faudra, qu’il faille.',
  pleuvoir: 'Pleuvoir only exists with il: il pleut, il pleuvait, il pleuvra.',
  voir: 'Voir: voy- in the plural and the imparfait, verr- in the future.',
  prevoir: 'Prévoir follows voir, except that its future is regular: je prévoirai.',
  croire: 'Croire: croy- in the plural and the imparfait, participle cru.',
  boire: 'Boire: buv- in the plural and the imparfait, boiv- in the third plural; participle bu.',
  cevoir: 'Verbs in -cevoir take ç before o and u (je reçois, reçu) and c before e (nous recevons).',
  prendre: 'Prendre loses its d in the plural (nous prenons) and doubles the n in the third plural (ils prennent). Participle pris.',
  mettre: 'Mettre: je mets, il met (one t), nous mettons; participle mis.',
  battre: 'Battre: je bats, il bat (one t), nous battons; participle battu.',
  rompre: 'Rompre is regular except il rompt (it keeps the p and t).',
  suivre: 'Suivre: je suis (like être!), il suit, nous suivons; participle suivi.',
  vivre: 'Vivre: je vis, nous vivons; participle vécu.',
  crire: 'Verbs in -crire have -v- in the plural (nous écrivons) and a participle in -it (écrit).',
  lire: 'Lire: -s- in the plural (nous lisons); participle lu.',
  rire: 'Rire: je ris, nous rions; the imparfait has two i’s (nous riions); participle ri.',
  plaire: 'Plaire: il plaît (circumflex), nous plaisons; participle plu (no feminine, no plural).',
  taire: 'Taire is like plaire, but il tait has no circumflex.',
  'naître': 'Naître: il naît, nous naissons; participle né, and it takes être.',
  vaincre: 'Vaincre: il vainc, then -qu- before a vowel (nous vainquons); participle vaincu.',
  suffire: 'Suffire: je suffis, nous suffisons; participle suffi.',
  venir: 'Venir and its family (devenir, revenir, se souvenir…): viens/viennent, viendr- in the future, participle venu. Most take être.',
  tenir: 'Tenir and its family (obtenir, retenir, soutenir…): tiens/tiennent, tiendr- in the future, participle tenu. All take avoir.',
  courir: 'Courir has a double r in the future (je courrai) and a participle couru.',
  mourir: 'Mourir: meurs/meurent, mourr- in the future, participle mort, and it takes être.',
  cueillir: 'Cueillir has -er endings in the present (je cueille) and an -er future (je cueillerai).',
  fuir: 'Fuir: -y- in the plural and the imparfait (nous fuyons), participle fui.',
};

/** A few other verbs that follow the same pattern. */
export function familyOf(verb: Verb, limit = 4): string[] {
  if (REGULAR_MODELS.has(verb.model) || SPELLING_MODELS.has(verb.model)) return [];
  return VERBS.filter(v => v.model === verb.model && v.inf !== verb.inf && !v.reflexive).map(v => v.inf).slice(0, limit);
}

const COMPOUND: ReadonlySet<FormId> = new Set<FormId>(['passe-compose', 'plus-que-parfait', 'futur-anterieur', 'conditionnel-passe', 'subjonctif-passe']);

/** Why the answer is what it is: the recipe, the family, the helper verb. Never more than three lines. */
export function whyLines(verb: Verb, form: FormId): string[] {
  const lines = [FORM_INFO[form].recipe];
  const note = MODEL_NOTES[verb.model];
  if (note) {
    const family = familyOf(verb);
    lines.push(family.length ? `${note} Same pattern: ${family.join(', ')}.` : note);
  }
  if (COMPOUND.has(form) || form === 'participe-passe') {
    if (verb.reflexive) {
      const ex = conjugate(verb, 'passe-compose', 'elle')?.phrase;
      lines.push(`A reflexive verb takes être, so the participle agrees${ex ? `: ${ex}` : ''}.`);
    } else if (verb.aux === 'etre') {
      const ex = conjugate(verb, 'passe-compose', 'elle')?.phrase;
      lines.push(`${verb.inf} takes être, so the participle agrees${ex ? `: ${ex}` : ''}.`);
    } else if (verb.aux === 'both') {
      lines.push(`${verb.inf} takes être without an object (il est sorti) and avoir with one (il a sorti la voiture).`);
    }
  }
  if (verb.impersonal) lines.push(`${verb.inf} is only used with il.`);
  return lines.slice(0, 4);
}
