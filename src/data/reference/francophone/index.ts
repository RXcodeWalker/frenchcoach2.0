export {
  type FrancophoneCulturalNote,
  type FrancophoneGrammarPronunciationNote,
  type FrancophoneLinguisticProfile,
  type FrancophoneMacroArea,
  type FrancophoneMacroAreaId,
  type FrancophoneRegion,
  type FrancophoneSampleSentence,
  type FrancophoneVocabComparison,
} from './types';
export {
  FRANCOPHONE_MACRO_AREAS,
  FRANCOPHONE_REGIONS,
  getFrancophoneMacroArea,
  getFrancophoneRegion,
  getFrancophoneRegionsByMacroArea,
} from './regions';
export {
  FRANCOPHONE_HUB_PATH,
  FRANCOPHONE_HUB_PATH as HUB_PATH,
  FRANCOPHONE_LEAF_PATHS,
  FRANCOPHONE_LEAF_PATHS as LEAF_PATHS,
  francophonePath,
} from './paths';
export {
  FRANCOPHONE_HUB_SEO,
  buildFrancophoneSeo,
  getFrancophoneSeo,
  getFrancophoneSeo as getSeoForPath,
  getFrancophoneSeoBySlug,
} from './seo';
