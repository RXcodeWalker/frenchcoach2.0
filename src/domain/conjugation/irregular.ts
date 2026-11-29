import { agreeForms, assemble, attach, attachBoot, deriveImperative, PS_END, SUBJ_END, type PsType } from './endings';
import type { Aux, Four, Principal, Six, Three } from './types';

/**
 * Irregular verbs, written by hand from the grammar (nothing imported from a
 * table or another conjugator — docs/decisions/0017-verb-data-is-written-in-house.md).
 * A spec is the verb's principal parts relative to its *base* infinitive; a
 * derived verb adds a prefix, so `comprendre`, `apprendre` and `surprendre`
 * all use the `prendre` spec with "com", "ap" and "sur" in front.
 */

export interface Spec {
  pres: Six;
  /** Stem + ais/ais/ait/ions/iez/aient. */
  impf: string;
  /** Stem + ai/as/a/ons/ez/ont (the future) and ais… (the conditional). */
  fut: string;
  /** One stem, a [singular and 3rd plural, nous/vous] pair, or all six forms. */
  subj: string | readonly [string, string] | Six;
  /** [type, stem] → the passé simple, or all six forms. */
  ps: readonly [PsType, string] | Six;
  pp: string;
  ppForms?: Four;
  prp: string;
  /** Omitted: derived from the present. `null`: no imperative. */
  imp?: Three | null;
  aux?: Aux;
}

const isSix = (v: unknown): v is Six => Array.isArray(v) && v.length === 6;
const six = (...f: string[]): Six => f as unknown as Six;

function expand(spec: Spec, prefix: string): Principal {
  const p = (s: string) => (s === '' ? s : prefix + s);
  const all = (v: Six): Six => v.map(p) as unknown as Six;
  const pres = all(spec.pres);
  const subj: Six = isSix(spec.subj)
    ? all(spec.subj)
    : typeof spec.subj === 'string'
      ? attach(p(spec.subj), SUBJ_END)
      : attachBoot(p(spec.subj[0]), p(spec.subj[1]), SUBJ_END);
  const ps: Six = isSix(spec.ps) ? all(spec.ps) : attach(p(spec.ps[1]), PS_END[spec.ps[0]]);
  let imp: Three | null;
  if (spec.imp === null) imp = null;
  else if (spec.imp) imp = spec.imp.map(p) as unknown as Three;
  else imp = deriveImperative(pres);
  return assemble({
    pres,
    impfStem: p(spec.impf),
    futStem: p(spec.fut),
    subj,
    ps,
    imp,
    pp: spec.ppForms ? (spec.ppForms.map(p) as unknown as Four) : agreeForms(p(spec.pp)),
    prp: p(spec.prp),
    aux: spec.aux,
  });
}

/** A model for every verb that ends in `base` and differs only by what comes before it. */
export function fromBase(base: string, spec: Spec): (bare: string) => Principal {
  return bare => {
    if (!bare.endsWith(base)) throw new Error(`${bare} does not end in ${base}`);
    return expand(spec, bare.slice(0, bare.length - base.length));
  };
}

export const IRREGULAR_SPECS: Record<string, Spec> = {
  // ── the two helpers and the other very common ones ─────────────────────────
  'être': {
    pres: six('suis', 'es', 'est', 'sommes', 'êtes', 'sont'),
    impf: 'ét', fut: 'ser',
    subj: six('sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'),
    ps: ['u', 'f'], pp: 'été', prp: 'étant',
    imp: ['sois', 'soyons', 'soyez'],
  },
  avoir: {
    pres: six('ai', 'as', 'a', 'avons', 'avez', 'ont'),
    impf: 'av', fut: 'aur',
    subj: six('aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'),
    ps: ['u', 'e'], pp: 'eu', prp: 'ayant',
    imp: ['aie', 'ayons', 'ayez'],
  },
  aller: {
    pres: six('vais', 'vas', 'va', 'allons', 'allez', 'vont'),
    impf: 'all', fut: 'ir',
    subj: six('aille', 'ailles', 'aille', 'allions', 'alliez', 'aillent'),
    ps: ['a', 'all'], pp: 'allé', prp: 'allant',
    imp: ['va', 'allons', 'allez'], aux: 'etre',
  },
  faire: {
    pres: six('fais', 'fais', 'fait', 'faisons', 'faites', 'font'),
    impf: 'fais', fut: 'fer', subj: 'fass',
    ps: ['i', 'f'], pp: 'fait', prp: 'faisant',
  },
  dire: {
    pres: six('dis', 'dis', 'dit', 'disons', 'dites', 'disent'),
    impf: 'dis', fut: 'dir', subj: 'dis',
    ps: ['i', 'd'], pp: 'dit', prp: 'disant',
  },
  pouvoir: {
    pres: six('peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'),
    impf: 'pouv', fut: 'pourr', subj: 'puiss',
    ps: ['u', 'p'], pp: 'pu', prp: 'pouvant', imp: null,
  },
  vouloir: {
    pres: six('veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'),
    impf: 'voul', fut: 'voudr',
    subj: six('veuille', 'veuilles', 'veuille', 'voulions', 'vouliez', 'veuillent'),
    ps: ['u', 'voul'], pp: 'voulu', prp: 'voulant',
    imp: ['veuille', 'veuillons', 'veuillez'],
  },
  savoir: {
    pres: six('sais', 'sais', 'sait', 'savons', 'savez', 'savent'),
    impf: 'sav', fut: 'saur', subj: 'sach',
    ps: ['u', 's'], pp: 'su', prp: 'sachant',
    imp: ['sache', 'sachons', 'sachez'],
  },
  devoir: {
    pres: six('dois', 'dois', 'doit', 'devons', 'devez', 'doivent'),
    impf: 'dev', fut: 'devr', subj: ['doiv', 'dev'],
    ps: ['u', 'd'], pp: 'dû', ppForms: ['dû', 'due', 'dus', 'dues'], prp: 'devant', imp: null,
  },
  valoir: {
    pres: six('vaux', 'vaux', 'vaut', 'valons', 'valez', 'valent'),
    impf: 'val', fut: 'vaudr',
    subj: six('vaille', 'vailles', 'vaille', 'valions', 'valiez', 'vaillent'),
    ps: ['u', 'val'], pp: 'valu', prp: 'valant', imp: null,
  },
  falloir: {
    pres: six('', '', 'faut', '', '', ''),
    impf: 'fall', fut: 'faudr', subj: 'faill',
    ps: ['u', 'fall'], pp: 'fallu', prp: '', imp: null,
  },
  pleuvoir: {
    pres: six('', '', 'pleut', '', '', ''),
    impf: 'pleuv', fut: 'pleuvr', subj: 'pleuv',
    ps: ['u', 'pl'], pp: 'plu', prp: 'pleuvant', imp: null,
  },
  voir: {
    pres: six('vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'),
    impf: 'voy', fut: 'verr', subj: ['voi', 'voy'],
    ps: ['i', 'v'], pp: 'vu', prp: 'voyant',
  },
  // prévoir: like voir, but the future is regular (je prévoirai)
  prevoir: {
    pres: six('vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'),
    impf: 'voy', fut: 'voir', subj: ['voi', 'voy'],
    ps: ['i', 'v'], pp: 'vu', prp: 'voyant',
  },
  croire: {
    pres: six('crois', 'crois', 'croit', 'croyons', 'croyez', 'croient'),
    impf: 'croy', fut: 'croir', subj: ['croi', 'croy'],
    ps: ['u', 'cr'], pp: 'cru', prp: 'croyant',
  },
  boire: {
    pres: six('bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'),
    impf: 'buv', fut: 'boir', subj: ['boiv', 'buv'],
    ps: ['u', 'b'], pp: 'bu', prp: 'buvant',
  },
  cevoir: {
    pres: six('çois', 'çois', 'çoit', 'cevons', 'cevez', 'çoivent'),
    impf: 'cev', fut: 'cevr', subj: ['çoiv', 'cev'],
    ps: ['u', 'ç'], pp: 'çu', prp: 'cevant',
  },
  // ── -re verbs ──────────────────────────────────────────────────────────────
  prendre: {
    pres: six('prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'),
    impf: 'pren', fut: 'prendr', subj: ['prenn', 'pren'],
    ps: ['i', 'pr'], pp: 'pris', prp: 'prenant',
  },
  mettre: {
    pres: six('mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'),
    impf: 'mett', fut: 'mettr', subj: 'mett',
    ps: ['i', 'm'], pp: 'mis', prp: 'mettant',
  },
  battre: {
    pres: six('bats', 'bats', 'bat', 'battons', 'battez', 'battent'),
    impf: 'batt', fut: 'battr', subj: 'batt',
    ps: ['i', 'batt'], pp: 'battu', prp: 'battant',
  },
  rompre: {
    pres: six('romps', 'romps', 'rompt', 'rompons', 'rompez', 'rompent'),
    impf: 'romp', fut: 'rompr', subj: 'romp',
    ps: ['i', 'romp'], pp: 'rompu', prp: 'rompant',
  },
  suivre: {
    pres: six('suis', 'suis', 'suit', 'suivons', 'suivez', 'suivent'),
    impf: 'suiv', fut: 'suivr', subj: 'suiv',
    ps: ['i', 'suiv'], pp: 'suivi', prp: 'suivant',
  },
  vivre: {
    pres: six('vis', 'vis', 'vit', 'vivons', 'vivez', 'vivent'),
    impf: 'viv', fut: 'vivr', subj: 'viv',
    ps: ['u', 'véc'], pp: 'vécu', prp: 'vivant',
  },
  crire: {
    pres: six('cris', 'cris', 'crit', 'crivons', 'crivez', 'crivent'),
    impf: 'criv', fut: 'crir', subj: 'criv',
    ps: ['i', 'criv'], pp: 'crit', prp: 'crivant',
  },
  lire: {
    pres: six('lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'),
    impf: 'lis', fut: 'lir', subj: 'lis',
    ps: ['u', 'l'], pp: 'lu', prp: 'lisant',
  },
  rire: {
    pres: six('ris', 'ris', 'rit', 'rions', 'riez', 'rient'),
    impf: 'ri', fut: 'rir', subj: 'ri',
    ps: ['i', 'r'], pp: 'ri', prp: 'riant',
  },
  plaire: {
    pres: six('plais', 'plais', 'plaît', 'plaisons', 'plaisez', 'plaisent'),
    impf: 'plais', fut: 'plair', subj: 'plais',
    ps: ['u', 'pl'], pp: 'plu', prp: 'plaisant',
  },
  taire: {
    pres: six('tais', 'tais', 'tait', 'taisons', 'taisez', 'taisent'),
    impf: 'tais', fut: 'tair', subj: 'tais',
    ps: ['u', 't'], pp: 'tu', prp: 'taisant',
  },
  'naître': {
    pres: six('nais', 'nais', 'naît', 'naissons', 'naissez', 'naissent'),
    impf: 'naiss', fut: 'naîtr', subj: 'naiss',
    ps: ['i', 'naqu'], pp: 'né', prp: 'naissant', aux: 'etre',
  },
  vaincre: {
    pres: six('vaincs', 'vaincs', 'vainc', 'vainquons', 'vainquez', 'vainquent'),
    impf: 'vainqu', fut: 'vaincr', subj: 'vainqu',
    ps: ['i', 'vainqu'], pp: 'vaincu', prp: 'vainquant',
  },
  suffire: {
    pres: six('suffis', 'suffis', 'suffit', 'suffisons', 'suffisez', 'suffisent'),
    impf: 'suffis', fut: 'suffir', subj: 'suffis',
    ps: ['i', 'suff'], pp: 'suffi', prp: 'suffisant',
  },
  // ── -ir verbs ──────────────────────────────────────────────────────────────
  venir: {
    pres: six('viens', 'viens', 'vient', 'venons', 'venez', 'viennent'),
    impf: 'ven', fut: 'viendr', subj: ['vienn', 'ven'],
    ps: ['in', 'v'], pp: 'venu', prp: 'venant', aux: 'etre',
  },
  tenir: {
    pres: six('tiens', 'tiens', 'tient', 'tenons', 'tenez', 'tiennent'),
    impf: 'ten', fut: 'tiendr', subj: ['tienn', 'ten'],
    ps: ['in', 't'], pp: 'tenu', prp: 'tenant',
  },
  courir: {
    pres: six('cours', 'cours', 'court', 'courons', 'courez', 'courent'),
    impf: 'cour', fut: 'courr', subj: 'cour',
    ps: ['u', 'cour'], pp: 'couru', prp: 'courant',
  },
  mourir: {
    pres: six('meurs', 'meurs', 'meurt', 'mourons', 'mourez', 'meurent'),
    impf: 'mour', fut: 'mourr', subj: ['meur', 'mour'],
    ps: ['u', 'mour'], pp: 'mort', prp: 'mourant', aux: 'etre',
  },
  cueillir: {
    pres: six('cueille', 'cueilles', 'cueille', 'cueillons', 'cueillez', 'cueillent'),
    impf: 'cueill', fut: 'cueiller', subj: 'cueill',
    ps: ['i', 'cueill'], pp: 'cueilli', prp: 'cueillant',
  },
  fuir: {
    pres: six('fuis', 'fuis', 'fuit', 'fuyons', 'fuyez', 'fuient'),
    impf: 'fuy', fut: 'fuir', subj: ['fui', 'fuy'],
    ps: ['i', 'fu'], pp: 'fui', prp: 'fuyant',
  },
};

// ── families written from the infinitive's own root ─────────────────────────

/** partir, sortir, dormir, sentir, servir, mentir: the last consonant of the stem drops in the singular. */
export function partirFamily(bare: string): Principal {
  const root = bare.slice(0, -2);
  const short = root.slice(0, -1);
  return assemble({
    pres: six(`${short}s`, `${short}s`, `${short}t`, `${root}ons`, `${root}ez`, `${root}ent`),
    impfStem: root,
    futStem: `${root}ir`,
    subj: attach(root, SUBJ_END),
    ps: attach(root, PS_END.i),
    pp: `${root}i`,
    prp: `${root}ant`,
  });
}

/** ouvrir, couvrir, découvrir, offrir, souffrir: -er endings in the present, a participle in -ert. */
export function ouvrirFamily(bare: string): Principal {
  const root = bare.slice(0, -2);
  return assemble({
    pres: attach(root, ['e', 'es', 'e', 'ons', 'ez', 'ent']),
    impfStem: root,
    futStem: `${root}ir`,
    subj: attach(root, SUBJ_END),
    ps: attach(root, PS_END.i),
    // ouvrir → ouvert, offrir → offert, souffrir → souffert: the r of -rir is replaced, not kept
    pp: `${bare.slice(0, -3)}ert`,
    prp: `${root}ant`,
  });
}

/** connaître, paraître, apparaître, disparaître, reconnaître. */
export function aitreFamily(bare: string): Principal {
  const root = bare.slice(0, -5);
  return assemble({
    pres: six(`${root}ais`, `${root}ais`, `${root}aît`, `${root}aissons`, `${root}aissez`, `${root}aissent`),
    impfStem: `${root}aiss`,
    futStem: `${root}aîtr`,
    subj: attach(`${root}aiss`, SUBJ_END),
    ps: attach(root, PS_END.u),
    pp: `${root}u`,
    prp: `${root}aissant`,
  });
}

/** craindre, peindre, éteindre, atteindre, joindre, plaindre. */
export function indreFamily(bare: string): Principal {
  const root = bare.slice(0, -4);
  return assemble({
    pres: six(`${root}ns`, `${root}ns`, `${root}nt`, `${root}gnons`, `${root}gnez`, `${root}gnent`),
    impfStem: `${root}gn`,
    futStem: `${root}ndr`,
    subj: attach(`${root}gn`, SUBJ_END),
    ps: attach(`${root}gn`, PS_END.i),
    pp: `${root}nt`,
    prp: `${root}gnant`,
  });
}

/** conduire, construire, détruire, produire, traduire, réduire, cuire. */
export function uireFamily(bare: string): Principal {
  const root = bare.slice(0, -3);
  return assemble({
    pres: six(`${root}is`, `${root}is`, `${root}it`, `${root}isons`, `${root}isez`, `${root}isent`),
    impfStem: `${root}is`,
    futStem: `${root}ir`,
    subj: attach(`${root}is`, SUBJ_END),
    ps: attach(`${root}is`, PS_END.i),
    pp: `${root}it`,
    prp: `${root}isant`,
  });
}

/** conclure, exclure. */
export function clureFamily(bare: string): Principal {
  const root = bare.slice(0, -2);
  return assemble({
    pres: six(`${root}s`, `${root}s`, `${root}t`, `${root}ons`, `${root}ez`, `${root}ent`),
    impfStem: root,
    futStem: `${root}r`,
    subj: attach(root, SUBJ_END),
    ps: attach(root.slice(0, -1), PS_END.u),
    pp: root,
    prp: `${root}ant`,
  });
}
