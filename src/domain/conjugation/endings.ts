import type { Four, Principal, Six, Three } from './types';

/** Endings shared by every verb. A stem plus one of these is a simple-tense form. */
export const IMPF_END: Six = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'];
export const FUT_END: Six = ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
export const SUBJ_END: Six = ['e', 'es', 'e', 'ions', 'iez', 'ent'];
export const PRES_ER: Six = ['e', 'es', 'e', 'ons', 'ez', 'ent'];

export type PsType = 'a' | 'i' | 'u' | 'in';
export const PS_END: Record<PsType, Six> = {
  a: ['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'],
  i: ['is', 'is', 'it', 'îmes', 'îtes', 'irent'],
  u: ['us', 'us', 'ut', 'ûmes', 'ûtes', 'urent'],
  in: ['ins', 'ins', 'int', 'înmes', 'întes', 'inrent'],
};

/**
 * -ger and -cer verbs keep the sound of the stem: the g gets an e and the c a
 * cedilla before a, o, u (mangeons, commençais), never before e, i, è, é.
 */
export function soften(stem: string, ending: string, kind: 'g' | 'c' | null): string {
  if (kind && /^[aouâôû]/.test(ending)) {
    if (kind === 'g' && stem.endsWith('g')) return `${stem}e${ending}`;
    if (kind === 'c' && stem.endsWith('c')) return `${stem.slice(0, -1)}ç${ending}`;
  }
  return stem + ending;
}

export function attach(stem: string, endings: Six, kind: 'g' | 'c' | null = null): Six {
  return endings.map(e => soften(stem, e, kind)) as unknown as Six;
}

/** Two stems: `sg` for je/tu/il/ils (the "boot" of a stem-changing verb) and `pl` for nous/vous. */
export function attachBoot(sg: string, pl: string, endings: Six, kind: 'g' | 'c' | null = null): Six {
  return [
    soften(sg, endings[0], kind),
    soften(sg, endings[1], kind),
    soften(sg, endings[2], kind),
    soften(pl, endings[3], kind),
    soften(pl, endings[4], kind),
    soften(sg, endings[5], kind),
  ];
}

/** Regular masculine/feminine/plural spellings of a past participle. */
export function agreeForms(ms: string): Four {
  const fs = `${ms}e`;
  const mp = /[sx]$/.test(ms) ? ms : `${ms}s`;
  return [ms, fs, mp, `${fs}s`];
}

/** The tu form of an imperative: -es → -e for verbs whose je form ends in -e (mange, ouvre, va). */
export function deriveImperative(pres: Six): Three {
  const tu = pres[0].endsWith('e') && pres[1].endsWith('es') ? pres[1].slice(0, -1) : pres[1];
  return [tu, pres[3], pres[4]];
}

export function assemble(p: {
  pres: Six;
  impfStem: string;
  futStem: string;
  subj: Six;
  ps: Six;
  imp?: Three | null;
  pp: string | Four;
  prp: string;
  aux?: 'avoir' | 'etre';
  soft?: 'g' | 'c' | null;
  alts?: Principal['alts'];
}): Principal {
  const soft = p.soft ?? null;
  return {
    pres: p.pres,
    impf: attach(p.impfStem, IMPF_END, soft),
    fut: attach(p.futStem, FUT_END),
    cond: attach(p.futStem, IMPF_END),
    subj: p.subj,
    ps: p.ps,
    imp: p.imp === undefined ? deriveImperative(p.pres) : p.imp,
    pp: typeof p.pp === 'string' ? agreeForms(p.pp) : p.pp,
    prp: p.prp,
    aux: p.aux ?? 'avoir',
    alts: p.alts,
  };
}
