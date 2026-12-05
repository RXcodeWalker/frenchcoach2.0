import { describe, expect, it } from 'vitest';
import { SITE_LINK_GROUPS, SITE_REFERENCE_LINKS } from '../../../components/marketing/siteLinks';
import { ROUTES } from '../../../config/routes';
import { REFERENCE_PUBLIC_PATHS } from '../../../data/seo/referencePaths';
import { TOPICS } from '../../../data/topics';
import {
  HOME_ESSENTIAL_RESOURCE_HREFS,
  RESOURCE_ITEMS,
  TOOL_SUB_ITEMS,
  buildSmartResourcePicks,
  filterResources,
} from '../resourcesCatalog';

describe('resourcesCatalog single source of truth', () => {
  it('includes every link from SITE_LINK_GROUPS and SITE_REFERENCE_LINKS', () => {
    const expectedHrefs = [
      ...SITE_LINK_GROUPS.flatMap((g) => g.links.map((l) => l.href)),
      ...SITE_REFERENCE_LINKS.map((l) => l.href),
    ];
    const catalogHrefs = RESOURCE_ITEMS.map((item) => item.href);
    expect(catalogHrefs).toEqual(expectedHrefs);
  });

  it('includes every top-level Reference & Library hub in SITE_REFERENCE_LINKS', () => {
    const refHubs = REFERENCE_PUBLIC_PATHS.filter((p) => !p.startsWith('/tools/'));
    const linkHrefs = new Set(SITE_REFERENCE_LINKS.map((l) => l.href));
    for (const hub of refHubs) {
      expect(linkHrefs.has(hub), `${hub} is missing from SITE_REFERENCE_LINKS`).toBe(true);
    }
  });

  it('every catalog item, tool sub-item, and Home shortcut resolves to a real route', () => {
    const knownRoutes = new Set(ROUTES.map((r) => r.path));
    for (const item of [...RESOURCE_ITEMS, ...TOOL_SUB_ITEMS]) {
      expect(knownRoutes.has(item.href), item.href).toBe(true);
    }
    for (const href of HOME_ESSENTIAL_RESOURCE_HREFS) {
      expect(knownRoutes.has(href), href).toBe(true);
    }
  });

  it('filters by group and matches titles, hints, keywords, and interactive tools', () => {
    expect(filterResources('', 'all')).toHaveLength(RESOURCE_ITEMS.length);
    expect(filterResources('', 'understand').every((i) => i.group === 'understand')).toBe(true);

    const subjunctive = filterResources('subjunctive', 'all');
    expect(subjunctive.some((i) => i.href === '/grammar')).toBe(true);

    const liaisonTool = filterResources('liaison', 'all');
    expect(liaisonTool.some((i) => i.href === '/tools/liaison-checker')).toBe(true);
  });

  it('builds valid topic-aware smart picks for every core topic and pre-exam learners', () => {
    const knownRoutes = new Set(ROUTES.map((r) => r.path));

    const preExam = buildSmartResourcePicks({ examCount: 0 });
    expect(preExam.length).toBeGreaterThanOrEqual(3);
    expect(preExam.some((p) => p.href === '/igcse-french-speaking')).toBe(true);

    for (const topic of TOPICS.filter((t) => !t.isAdvanced)) {
      const picks = buildSmartResourcePicks({ weakestTopicKey: topic.key, examCount: 1 });
      expect(picks.length).toBeGreaterThanOrEqual(3);
      for (const pick of picks) {
        expect(knownRoutes.has(pick.href), `${topic.key} -> ${pick.href}`).toBe(true);
      }
    }
  });
});
