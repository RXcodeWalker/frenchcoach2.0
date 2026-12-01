/** Stable URL slugs for the free public French tools (indexable, in the sitemap). */

export const TOOLS_HUB_PATH = '/tools' as const;

export const TOOL_NUMBERS_PATH = '/tools/numbers' as const;
export const TOOL_LIAISON_PATH = '/tools/liaison' as const;
export const TOOL_GENDER_PATH = '/tools/gender' as const;
export const TOOL_DATES_PATH = '/tools/dates' as const;

export const PUBLIC_TOOL_PATHS: readonly string[] = [
  TOOL_NUMBERS_PATH,
  TOOL_LIAISON_PATH,
  TOOL_GENDER_PATH,
  TOOL_DATES_PATH,
] as const;

export const PUBLIC_TOOLS_ALL_PATHS: readonly string[] = [TOOLS_HUB_PATH, ...PUBLIC_TOOL_PATHS];