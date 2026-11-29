import { aitreFamily, clureFamily, fromBase, indreFamily, IRREGULAR_SPECS, ouvrirFamily, partirFamily, uireFamily } from './irregular';
import { erPrincipal, irPrincipal, rePrincipal, type ErKind } from './regular';
import type { Principal } from './types';

/**
 * The model registry: a verb's `model` names how its principal parts are
 * built. Regular families work from the infinitive; irregular models name the
 * base verb they were written for, and the verb adds any prefix.
 */

export type Builder = (bare: string) => Principal;

const ER_KINDS: readonly ErKind[] = ['er', 'ger', 'cer', 'eler', 'eter', 'e-er', 'é-er', 'é-ger', 'oyer', 'ayer', 'envoyer'];

/** Models whose spec name is not the base infinitive they attach to. */
const BASE_OF: Record<string, string> = { prevoir: 'voir' };

const registry = new Map<string, Builder>();
for (const kind of ER_KINDS) registry.set(kind, bare => erPrincipal(kind, bare));
registry.set('ir', irPrincipal);
registry.set('re', rePrincipal);
registry.set('partir', partirFamily);
registry.set('ouvrir', ouvrirFamily);
registry.set('aitre', aitreFamily);
registry.set('indre', indreFamily);
registry.set('uire', uireFamily);
registry.set('clure', clureFamily);
for (const [name, spec] of Object.entries(IRREGULAR_SPECS)) {
  registry.set(name, fromBase(BASE_OF[name] ?? name, spec));
}

export function hasModel(id: string): boolean {
  return registry.has(id);
}

export function modelIds(): string[] {
  return [...registry.keys()];
}

export function buildPrincipal(model: string, bare: string): Principal {
  const build = registry.get(model);
  if (!build) throw new Error(`unknown conjugation model "${model}" for ${bare}`);
  return build(bare);
}

/** The three regular families: the rule is the same for every verb in them. */
export const REGULAR_MODELS: ReadonlySet<string> = new Set(['er', 'ir', 're']);
/** Regular in sound, but the spelling of the stem changes (mangeons, commençons, j'appelle, j'achète, je paie). */
export const SPELLING_MODELS: ReadonlySet<string> = new Set(['ger', 'cer', 'eler', 'eter', 'e-er', 'é-er', 'é-ger', 'oyer', 'ayer']);
