import { FRANCOPHONE_REGIONS } from './regions';

export const FRANCOPHONE_HUB_PATH = '/francophone';

export function francophonePath(slug: string): string {
  return `${FRANCOPHONE_HUB_PATH}/${slug}`;
}

export const FRANCOPHONE_LEAF_PATHS: readonly string[] = FRANCOPHONE_REGIONS.map((r) => francophonePath(r.slug));
