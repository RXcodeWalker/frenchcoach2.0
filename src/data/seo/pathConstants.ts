/**
 * URL layout of the public SEO pages, in one place — and nothing else. Kept
 * apart from `paths.ts` (which enumerates the content-backed pages and so
 * imports every topic and role play) so a page that only needs a link, such as
 * the marking guide or About, does not download the content (~29 KB gzipped).
 */
export const IGCSE_PATH = '/igcse-french-speaking';
export const TOPICS_HUB_PATH = `${IGCSE_PATH}/topics`;
export const ROLEPLAY_HUB_PATH = `${IGCSE_PATH}/role-play`;
/** Two single guide pages beside the hubs: how the exam is marked, and the slips that cost marks. */
export const MARKING_PATH = `${IGCSE_PATH}/marking`;
export const MISTAKES_PATH = `${IGCSE_PATH}/common-mistakes`;
export const ANSWER_UPGRADES_PATH = `${IGCSE_PATH}/answer-upgrades`;
export const EXAMINER_SURVIVAL_PATH = `${IGCSE_PATH}/examiner-survival`;
export const CHEAT_SHEET_PATH = `${IGCSE_PATH}/cheat-sheet`;
export const WRITING_CROSSOVER_PATH = `${IGCSE_PATH}/writing-crossover`;
export const SENTENCE_FRAMES_PATH = `${IGCSE_PATH}/sentence-frames`;
export const SPEAKING_TRAPS_PATH = `${IGCSE_PATH}/speaking-traps`;
export const REVISION_PLAN_PATH = `${IGCSE_PATH}/revision-plan`;
export const PARENTS_TEACHERS_PATH = `${IGCSE_PATH}/for-parents-and-teachers`;

export const topicPath = (slug: string): string => `${TOPICS_HUB_PATH}/${slug}`;
export const rolePlayPath = (slug: string): string => `${ROLEPLAY_HUB_PATH}/${slug}`;

/** Reference & Library public SEO hubs (kept free of data imports). */
export const GRAMMAR_HUB_PATH = '/grammar';
export const WORDS_HUB_PATH = '/words';
export const CONJUGATE_HUB_PATH = '/conjugate';
export const IDIOMS_HUB_PATH = '/idioms';
export const CULTURE_HUB_PATH = '/culture';
export const LISTENING_HUB_PATH = '/listening';
export const READING_HUB_PATH = '/reading';
export const PRONUNCIATION_HUB_PATH = '/pronunciation';
export const TOOLS_HUB_PATH = '/tools';
export const ETIQUETTE_HUB_PATH = '/etiquette';
export const FRANCOPHONE_HUB_PATH = '/francophone';
export const ABBREVIATIONS_HUB_PATH = '/abbreviations';
export const FALSE_FRIENDS_HUB_PATH = '/false-friends';
export const PREPOSITIONS_HUB_PATH = '/prepositions';
export const CONNECTORS_HUB_PATH = '/connectors';
export const MIND_MAPS_HUB_PATH = '/mind-maps';
export const SPELLING_HUB_PATH = '/spelling';
