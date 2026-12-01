import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { TOOLS_HUB_PATH, TOOLS_LIST } from './paths';
import type { ToolDefinition } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const TOOLS_HUB_CRUMB = { name: 'Free French Tools', path: TOOLS_HUB_PATH };

export const TOOLS_HUB_SEO: PageSeo = {
  title: 'Free French Learning Tools: Numbers, Liaisons, Gender & Time',
  description:
    'Four free interactive French tools: number-to-French converter (France & Belgian/Swiss), liaison checker, noun gender guesser, and French date & time speaker with audio.',
  canonicalPath: TOOLS_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, TOOLS_HUB_CRUMB]),
    buildItemListSchema(TOOLS_LIST.map((t) => ({ name: t.title, path: t.path }))),
  ],
};

export function buildToolSeo(tool: ToolDefinition): PageSeo {
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    canonicalPath: tool.path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, TOOLS_HUB_CRUMB, { name: tool.shortTitle, path: tool.path }]),
      buildLearningResourceSchema({
        name: tool.title,
        description: tool.seoDescription,
        path: tool.path,
        teaches: tool.teaches,
        learningResourceType: 'Interactive tool',
      }),
    ],
  };
}

let cache: Map<string, PageSeo> | null = null;

function toolsSeoMap(): Map<string, PageSeo> {
  if (cache) return cache;
  cache = new Map<string, PageSeo>();
  cache.set(TOOLS_HUB_PATH, TOOLS_HUB_SEO);
  for (const tool of TOOLS_LIST) {
    cache.set(tool.path, buildToolSeo(tool));
  }
  return cache;
}

export function getToolsSeo(path: string): PageSeo | undefined {
  return toolsSeoMap().get(path);
}
