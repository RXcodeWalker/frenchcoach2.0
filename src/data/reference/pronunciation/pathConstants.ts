/**
 * Bare URL constants for the Pronunciation Encyclopedia.
 * Kept free of phoneme data so pages that only link to /pronunciation do not pull content.
 */
export const PRONUNCIATION_HUB_PATH = '/pronunciation';

export function pronunciationSoundPath(slug: string): string {
  return `${PRONUNCIATION_HUB_PATH}/${slug}`;
}
