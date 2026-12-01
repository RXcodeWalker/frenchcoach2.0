import { CLASSIC_IDIOMS } from './classicIdioms';
import { SLANG_AND_VERLAN } from './slangAndVerlan';
import type { IdiomEntry, IdiomRegister } from './types';

export const IDIOM_ENTRIES: readonly IdiomEntry[] = [...CLASSIC_IDIOMS, ...SLANG_AND_VERLAN];

const BY_SLUG = new Map<string, IdiomEntry>(IDIOM_ENTRIES.map((e) => [e.slug, e]));

export function getIdiomEntry(slug: string): IdiomEntry | undefined {
  return BY_SLUG.get(slug);
}

export function getIdiomsByRegister(register: IdiomRegister): readonly IdiomEntry[] {
  return IDIOM_ENTRIES.filter((e) => e.register === register);
}
