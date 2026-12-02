export {
  ABBREVIATION_CATEGORY_FR,
  ABBREVIATION_CATEGORY_LABEL,
  ABBREVIATION_CATEGORY_SHORT,
  ABBREVIATION_REGISTER_LABEL,
  type AbbreviationCategory,
  type AbbreviationEntry,
  type AbbreviationExample,
  type AbbreviationRegister,
} from './types';
export {
  ABBREVIATION_ENTRIES,
  getAbbreviationEntry,
  getAbbreviationsByCategory,
} from './entries';
export {
  ABBREVIATIONS_HUB_PATH,
  ABBREVIATIONS_HUB_PATH as HUB_PATH,
  ABBREVIATION_LEAF_PATHS,
  ABBREVIATION_LEAF_PATHS as LEAF_PATHS,
  abbreviationPath,
} from './paths';
export {
  ABBREVIATIONS_HUB_SEO,
  getAbbreviationSeo,
  getAbbreviationSeoBySlug,
  getSeoForPath,
} from './seo';
