import { ALL_VERBS } from './verbs';

export const CONJUGATE_HUB_PATH = '/conjugate';
export const HUB_PATH = CONJUGATE_HUB_PATH;

export function conjugateVerbPath(slug: string): string {
  return `${CONJUGATE_HUB_PATH}/${slug}`;
}

export const LEAF_PATHS: readonly string[] = ALL_VERBS.map((verb) => conjugateVerbPath(verb.slug));
