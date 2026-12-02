import { ETIQUETTE_SITUATIONS_PART_1 } from './situationsPart1';
import { ETIQUETTE_SITUATIONS_PART_2 } from './situationsPart2';
import type { EtiquetteCategoryId, EtiquetteSituation } from './types';

export const ETIQUETTE_SITUATIONS: readonly EtiquetteSituation[] = [
  ...ETIQUETTE_SITUATIONS_PART_1,
  ...ETIQUETTE_SITUATIONS_PART_2,
];

const situationMap = new Map<string, EtiquetteSituation>(ETIQUETTE_SITUATIONS.map((s) => [s.slug, s]));

export function getEtiquetteSituation(slug: string): EtiquetteSituation | undefined {
  return situationMap.get(slug);
}

export function getEtiquetteSituationsByCategory(category: EtiquetteCategoryId): readonly EtiquetteSituation[] {
  return ETIQUETTE_SITUATIONS.filter((s) => s.category === category);
}
