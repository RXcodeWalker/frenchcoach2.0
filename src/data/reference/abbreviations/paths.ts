import { ABBREVIATION_ENTRIES } from './entries';

export const ABBREVIATIONS_HUB_PATH = '/abbreviations';

export function abbreviationPath(slug: string): string {
  return `${ABBREVIATIONS_HUB_PATH}/${slug}`;
}

export const ABBREVIATION_LEAF_PATHS: readonly string[] = ABBREVIATION_ENTRIES.map((e) =>
  abbreviationPath(e.slug),
);
