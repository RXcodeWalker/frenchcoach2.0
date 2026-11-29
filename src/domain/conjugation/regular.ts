import { assemble, attach, attachBoot, IMPF_END, PRES_ER, PS_END, soften, SUBJ_END } from './endings';
import type { Principal, Six } from './types';

/**
 * The regular families. Each takes the infinitive without its ending
 * ("mang" for manger) and returns the verb's principal parts. The spelling
 * changes that make a few -er verbs look irregular are all handled here, once:
 * a verb joins a family by naming its model in `data/verbs`.
 */

export type ErKind =
  | 'er'      // parler
  | 'ger'     // manger: mangeons
  | 'cer'     // commencer: commençons
  | 'eler'    // appeler: j'appelle (double l)
  | 'eter'    // jeter: je jette (double t)
  | 'e-er'    // acheter: j'achète
  | 'é-er'    // espérer: j'espère
  | 'é-ger'   // protéger: je protège, nous protégeons
  | 'oyer'    // nettoyer: je nettoie
  | 'ayer'    // payer: je paie / je paye
  | 'envoyer'; // envoyer: j'envoie, j'enverrai

/** Replaces the last occurrence of `from` in `s`. */
function replaceLast(s: string, from: string, to: string): string {
  const i = s.lastIndexOf(from);
  return i < 0 ? s : s.slice(0, i) + to + s.slice(i + from.length);
}

interface Stems {
  /** je, tu, il, ils. */
  sg: string;
  /** nous, vous (and the imparfait, the participle, the passé simple). */
  pl: string;
  fut: string;
  /** Other spellings, for the verbs that have two (payer). */
  altSg?: string;
  altFut?: string;
}

function stemsFor(kind: ErKind, root: string): Stems {
  switch (kind) {
    case 'er':
    case 'ger':
    case 'cer':
      return { sg: root, pl: root, fut: `${root}er` };
    case 'eler':
    case 'eter':
      return { sg: `${root}${root.slice(-1)}`, pl: root, fut: `${root}${root.slice(-1)}er` };
    case 'e-er': {
      const sg = replaceLast(root, 'e', 'è');
      return { sg, pl: root, fut: `${sg}er` };
    }
    case 'é-er':
    case 'é-ger': {
      const sg = replaceLast(root, 'é', 'è');
      return { sg, pl: root, fut: `${root}er`, altFut: `${sg}er` };
    }
    case 'oyer':
      return { sg: `${root.slice(0, -1)}i`, pl: root, fut: `${root.slice(0, -1)}ier` };
    case 'ayer':
      return { sg: `${root.slice(0, -1)}i`, pl: root, fut: `${root.slice(0, -1)}ier`, altSg: root, altFut: `${root}er` };
    case 'envoyer':
      return { sg: `${root.slice(0, -1)}i`, pl: root, fut: `${root.slice(0, -3)}verr` };
  }
}

export function erPrincipal(kind: ErKind, bare: string): Principal {
  const root = bare.slice(0, -2);
  const st = stemsFor(kind, root);
  const soft = kind === 'ger' || kind === 'é-ger' ? 'g' : kind === 'cer' ? 'c' : null;
  const pres = attachBoot(st.sg, st.pl, PRES_ER, soft);
  const subj = attachBoot(st.sg, st.pl, SUBJ_END, soft);
  const alts: NonNullable<Principal['alts']> = {};
  if (st.altSg) {
    const altPres = attachBoot(st.altSg, st.pl, PRES_ER);
    const altSubj = attachBoot(st.altSg, st.pl, SUBJ_END);
    alts.pres = { 0: [altPres[0]], 1: [altPres[1]], 2: [altPres[2]], 5: [altPres[5]] };
    alts.subj = { 0: [altSubj[0]], 1: [altSubj[1]], 2: [altSubj[2]], 5: [altSubj[5]] };
    alts.imp = { 0: [altPres[1].slice(0, -1)] };
  }
  if (st.altFut) {
    const altFut = attach(st.altFut, ['ai', 'as', 'a', 'ons', 'ez', 'ont']);
    const altCond = attach(st.altFut, IMPF_END);
    alts.fut = Object.fromEntries(altFut.map((f, i) => [i, [f]]));
    alts.cond = Object.fromEntries(altCond.map((f, i) => [i, [f]]));
  }
  return assemble({
    pres,
    impfStem: st.pl,
    futStem: st.fut,
    subj,
    ps: attach(st.pl, PS_END.a, soft),
    pp: `${st.pl}é`,
    prp: soften(st.pl, 'ant', soft),
    soft,
    alts: Object.keys(alts).length ? alts : undefined,
  });
}

/** finir, choisir: -is -is -it -issons -issez -issent. */
export function irPrincipal(bare: string): Principal {
  const root = bare.slice(0, -2);
  const pres: Six = [`${root}is`, `${root}is`, `${root}it`, `${root}issons`, `${root}issez`, `${root}issent`];
  return assemble({
    pres,
    impfStem: `${root}iss`,
    futStem: `${root}ir`,
    subj: attach(`${root}iss`, SUBJ_END),
    ps: attach(root, PS_END.i),
    pp: `${root}i`,
    prp: `${root}issant`,
  });
}

/** vendre, attendre: -s -s (nothing) -ons -ez -ent. */
export function rePrincipal(bare: string): Principal {
  const root = bare.slice(0, -2);
  const pres: Six = [`${root}s`, `${root}s`, root, `${root}ons`, `${root}ez`, `${root}ent`];
  return assemble({
    pres,
    impfStem: root,
    futStem: `${root}r`,
    subj: attach(root, SUBJ_END),
    ps: attach(root, PS_END.i),
    pp: `${root}u`,
    prp: `${root}ant`,
  });
}
