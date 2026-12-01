import { PRONUNCIATION_HUB_PATH, pronunciationSoundPath } from './pathConstants';
import { PHONEMES } from './phonemes';

export * from './types';
export { PRONUNCIATION_HUB_PATH, pronunciationSoundPath } from './pathConstants';
export { PHONEMES, PRONUNCIATION_CATEGORIES, getPhonemeBySlug, getPhonemesByCategory } from './phonemes';
export { LIAISON_SILENT_RULES } from './liaisonAndSilent';
export { PRONUNCIATION_HUB_SEO, buildPhonemeSeo, getPronunciationSeo } from './seo';

// ── Integration contract (consumed by src/config/routes.ts & SEO pipeline) ──
export const HUB_PATH: string = PRONUNCIATION_HUB_PATH;
export const LEAF_PATHS: readonly string[] = PHONEMES.map((p) => pronunciationSoundPath(p.slug));
export { getPronunciationSeo as getSeoForPath } from './seo';
