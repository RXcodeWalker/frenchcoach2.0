export * from './types';
export * from './paths';
export * from './meta';
export * from './numberConverter';
export * from './liaisonChecker';
export * from './genderGuesser';
export * from './dateTimeSpeaker';

// Export contract for @integrator
import { TOOLS_HUB_PATH, TOOLS_PAGE_PATHS } from './paths';
import { getToolsSeo } from './meta';

export const HUB_PATH: string = TOOLS_HUB_PATH;
export const LEAF_PATHS: readonly string[] = TOOLS_PAGE_PATHS;
export const getSeoForPath = getToolsSeo;
