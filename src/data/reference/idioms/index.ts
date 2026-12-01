export {
  IDIOM_REGISTER_FR,
  IDIOM_REGISTER_LABEL,
  type IdiomDialogueLine,
  type IdiomEntry,
  type IdiomRegister,
} from './types';
export { IDIOM_ENTRIES, getIdiomEntry, getIdiomsByRegister } from './entries';
export {
  IDIOMS_HUB_PATH,
  IDIOMS_HUB_PATH as HUB_PATH,
  IDIOM_LEAF_PATHS,
  IDIOM_LEAF_PATHS as LEAF_PATHS,
  idiomPath,
} from './paths';
export {
  IDIOMS_HUB_SEO,
  buildIdiomSeo,
  getIdiomSeoBySlug,
  getIdiomsSeo,
  getIdiomsSeo as getSeoForPath,
} from './seo';
