import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { CONNECTOR_CATEGORIES, HUB_PATH, connectorCategoryPath } from './categories';
import type { ConnectorCategory } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const CONNECTORS_HUB_CRUMB = { name: 'French Connectors & Opinion Starters', path: HUB_PATH };

const TOTAL_CONNECTORS = CONNECTOR_CATEGORIES.reduce((sum, cat) => sum + cat.connectors.length, 0);

function buildCategoryTitle(category: ConnectorCategory): string {
  const withSuffix = `${category.title} — French Connectors`;
  if (withSuffix.length <= 75) return withSuffix;
  const shortSuffix = `${category.title} | French`;
  if (shortSuffix.length <= 75) return shortSuffix;
  return category.title.slice(0, 75);
}

function buildCategoryDescription(category: ConnectorCategory): string {
  const full = `${category.title} (${category.connectors.length} French connectors, A2–B2): ${category.summary} Includes audio examples and sentence upgrades.`;
  if (full.length >= 80 && full.length <= 190) return full;

  const medium = `${category.title}: ${category.summary}`;
  if (medium.length >= 80 && medium.length <= 190) return medium;

  if (medium.length < 80) {
    const padded = `${medium} Listen to French audio examples and compare basic vs upgraded sentences.`;
    return padded.length <= 190 ? padded : padded.slice(0, 187).trimEnd() + '...';
  }

  return medium.slice(0, 187).trimEnd() + '...';
}

export const CONNECTORS_HUB_SEO: PageSeo = {
  title: `French Connectors & Opinion Starters (${TOTAL_CONNECTORS} Phrases, A2–B2)`,
  description: `Master ${TOTAL_CONNECTORS} essential French connectors and opinion starters across ${CONNECTOR_CATEGORIES.length} categories with register tags, grammar notes, French audio, and sentence upgrades.`,
  canonicalPath: HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, CONNECTORS_HUB_CRUMB]),
    buildItemListSchema(
      CONNECTOR_CATEGORIES.map((c) => ({ name: c.title, path: connectorCategoryPath(c.slug) })),
    ),
  ],
};

export function buildConnectorCategorySeo(category: ConnectorCategory): PageSeo {
  const path = connectorCategoryPath(category.slug);
  const description = buildCategoryDescription(category);
  return {
    title: buildCategoryTitle(category),
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, CONNECTORS_HUB_CRUMB, { name: category.title, path }]),
      buildLearningResourceSchema({
        name: `${category.title} (French connectors A2–B2)`,
        description,
        path,
        teaches: `French discourse connectors: ${category.title}`,
        learningResourceType: 'French connectors guide and sentence upgrade tool',
      }),
    ],
  };
}

let seoCache: Map<string, PageSeo> | null = null;

function getSeoMap(): Map<string, PageSeo> {
  if (seoCache) return seoCache;
  const map = new Map<string, PageSeo>();
  map.set(HUB_PATH, CONNECTORS_HUB_SEO);
  for (const category of CONNECTOR_CATEGORIES) {
    map.set(connectorCategoryPath(category.slug), buildConnectorCategorySeo(category));
  }
  seoCache = map;
  return map;
}

/** Stable cached SEO entry for `/connectors` and every `/connectors/:category` page. */
export function getSeoForPath(path: string): PageSeo | undefined {
  return getSeoMap().get(path);
}
