import { FRANCOPHONE_REGIONS_PART_1 } from './regionsPart1';
import { FRANCOPHONE_REGIONS_PART_2 } from './regionsPart2';
import type { FrancophoneMacroArea, FrancophoneMacroAreaId, FrancophoneRegion } from './types';

export const FRANCOPHONE_MACRO_AREAS: readonly FrancophoneMacroArea[] = [
  {
    id: 'americas',
    label: 'Americas',
    description: 'Québec, Ontario, Acadie, and Louisiana—North American French varieties with 17th-century roots.',
  },
  {
    id: 'europe',
    label: 'Europe',
    description: 'Belgium, Switzerland, and Southern France—decimal numbers, substrate idioms, and melodic accents.',
  },
  {
    id: 'africa',
    label: 'Africa',
    description: 'West, Central, and North Africa—the demographic and creative heart of global French.',
  },
  {
    id: 'overseas-regional',
    label: 'Overseas & Regional France',
    description: 'Antilles, Réunion, Northern France, Alsace, and Brittany—Creole, Celtic, Picard, and Germanic contact.',
  },
];

export const FRANCOPHONE_REGIONS: readonly FrancophoneRegion[] = [
  ...FRANCOPHONE_REGIONS_PART_1,
  ...FRANCOPHONE_REGIONS_PART_2,
];

const REGION_BY_SLUG = new Map<string, FrancophoneRegion>(FRANCOPHONE_REGIONS.map((r) => [r.slug, r]));
const MACRO_AREA_BY_ID = new Map<FrancophoneMacroAreaId, FrancophoneMacroArea>(
  FRANCOPHONE_MACRO_AREAS.map((m) => [m.id, m]),
);

export function getFrancophoneRegion(slug: string): FrancophoneRegion | undefined {
  return REGION_BY_SLUG.get(slug);
}

export function getFrancophoneRegionsByMacroArea(area: FrancophoneMacroAreaId): readonly FrancophoneRegion[] {
  return FRANCOPHONE_REGIONS.filter((r) => r.macroArea === area);
}

export function getFrancophoneMacroArea(id: FrancophoneMacroAreaId): FrancophoneMacroArea {
  return MACRO_AREA_BY_ID.get(id)!;
}
