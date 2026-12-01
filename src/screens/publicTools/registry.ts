import { createElement, type ReactElement } from 'react';
import {
  PUBLIC_TOOL_PATHS,
  TOOL_DATES_PATH,
  TOOL_GENDER_PATH,
  TOOL_LIAISON_PATH,
  TOOL_NUMBERS_PATH,
  TOOLS_HUB_PATH,
} from '../../data/publicTools/paths';
import { ToolsHub } from './ToolsHub';
import { NumberTool } from './NumberTool';
import { LiaisonTool } from './LiaisonTool';
import { GenderTool } from './GenderTool';
import { DatesTool } from './DatesTool';

/** Page element for prerender (`scripts/seo/prerender.ts`), same views as the lazy routes. */
export function publicToolsElement(path: string): ReactElement | undefined {
  if (path === TOOLS_HUB_PATH) return createElement(ToolsHub);
  if (path === TOOL_NUMBERS_PATH) return createElement(NumberTool);
  if (path === TOOL_LIAISON_PATH) return createElement(LiaisonTool);
  if (path === TOOL_GENDER_PATH) return createElement(GenderTool);
  if (path === TOOL_DATES_PATH) return createElement(DatesTool);
  return undefined;
}

export const PUBLIC_TOOLS_PRERENDER_PATHS = [TOOLS_HUB_PATH, ...PUBLIC_TOOL_PATHS] as const;