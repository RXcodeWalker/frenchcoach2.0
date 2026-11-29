import { buildPrincipal, REGULAR_MODELS, SPELLING_MODELS } from './models';
import type { Level, Principal, Verb, VerbTag } from './types';

/**
 * How a verb is declared in `data/verbs`: [infinitive, English, level, model?, flags?].
 *
 * The model is inferred when it is left out: -ger → "ger", -cer → "cer", -er →
 * "er", -ir → "ir" (finir), -re → "re" (vendre). Anything else names its model.
 * Flags: E — takes être; A — takes avoir (overrides the model's être); B — être when intransitive, avoir with an object (être
 * is the one drilled, avoir also accepted); I — impersonal (il only); N — a
 * reflexive whose participle does not agree; H — aspirated h (je hurle).
 */
export type VerbSpec = readonly [inf: string, en: string, level: Level, model?: string, flags?: string];

export function inferModel(bare: string): string {
  if (bare.endsWith('ger')) return 'ger';
  if (bare.endsWith('cer')) return 'cer';
  if (bare.endsWith('er')) return 'er';
  if (bare.endsWith('ir')) return 'ir';
  if (bare.endsWith('re')) return 're';
  throw new Error(`cannot infer a conjugation model for ${bare}`);
}

export function splitReflexive(inf: string): { bare: string; reflexive: boolean } {
  if (inf.startsWith('se ')) return { bare: inf.slice(3), reflexive: true };
  if (inf.startsWith("s'")) return { bare: inf.slice(2), reflexive: true };
  return { bare: inf, reflexive: false };
}

const principals = new Map<string, Principal>();

/** The verb's principal parts, built once. */
export function principalOf(verb: Pick<Verb, 'model' | 'bare'>): Principal {
  const key = `${verb.model}|${verb.bare}`;
  let p = principals.get(key);
  if (!p) {
    p = buildPrincipal(verb.model, verb.bare);
    principals.set(key, p);
  }
  return p;
}

export function makeVerb([inf, en, level, model, flags = '']: VerbSpec): Verb {
  const { bare, reflexive } = splitReflexive(inf);
  const resolved = model ?? inferModel(bare);
  const principal = buildPrincipal(resolved, bare);
  principals.set(`${resolved}|${bare}`, principal);

  const aux: Verb['aux'] = flags.includes('A') ? 'avoir' : reflexive || flags.includes('E') ? 'etre' : flags.includes('B') ? 'both' : principal.aux;
  const tags: VerbTag[] = [];
  if (resolved === 'er') tags.push('regular-er');
  else if (resolved === 'ir') tags.push('regular-ir');
  else if (resolved === 're') tags.push('regular-re');
  else if (SPELLING_MODELS.has(resolved)) tags.push('spelling');
  else tags.push('irregular');
  if (!reflexive && (aux === 'etre' || aux === 'both')) tags.push('etre');
  if (reflexive) tags.push('reflexive');

  return {
    inf,
    bare,
    reflexive,
    en,
    level,
    model: resolved,
    aux,
    impersonal: flags.includes('I'),
    noAgreement: flags.includes('N'),
    hAspire: flags.includes('H'),
    tags,
  };
}

/** True for the three regular families, whose forms follow one rule. */
export function isRegularModel(model: string): boolean {
  return REGULAR_MODELS.has(model);
}
