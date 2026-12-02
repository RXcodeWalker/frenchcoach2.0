import { ETIQUETTE_SITUATIONS } from './situations';

export const ETIQUETTE_HUB_PATH = '/etiquette';

export function etiquettePath(slug: string): string {
  return `${ETIQUETTE_HUB_PATH}/${slug}`;
}

export const ETIQUETTE_LEAF_PATHS: readonly string[] = ETIQUETTE_SITUATIONS.map((s) => etiquettePath(s.slug));
