import { IDIOM_ENTRIES } from './entries';

export const IDIOMS_HUB_PATH = '/idioms';

export function idiomPath(slug: string): string {
  return `${IDIOMS_HUB_PATH}/${slug}`;
}

export const IDIOM_LEAF_PATHS: readonly string[] = IDIOM_ENTRIES.map((e) => idiomPath(e.slug));
