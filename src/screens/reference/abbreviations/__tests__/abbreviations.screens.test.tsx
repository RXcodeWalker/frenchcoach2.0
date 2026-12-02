import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ROUTES } from '../../../../config/routes';
import {
  HUB_PATH,
  LEAF_PATHS,
  getSeoForPath,
} from '../../../../data/reference/abbreviations';
import {
  AbbreviationDetailView,
  ROUTE_PATTERN,
  renderPath,
} from '../index';

const decode = (s: string) =>
  s
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const textOf = (markup: string) =>
  decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

const ALL_PATHS = [HUB_PATH, ...LEAF_PATHS];

describe('abbreviations reference screens (SSR)', () => {
  it('exposes the expected route pattern and returns undefined for unknown paths', () => {
    expect(ROUTE_PATTERN).toBe('/abbreviations/:term');
    expect(renderPath('/abbreviations/unknown-shortcut')).toBeUndefined();
    expect(renderPath('/idioms')).toBeUndefined();
  });

  it('renders a helpful not-found state for unknown slugs', () => {
    const markup = renderToStaticMarkup(<AbbreviationDetailView slug="unknown-slug" />);
    expect(markup).toContain('Shortcut not found');
    expect(markup).toContain(`href="${HUB_PATH}"`);
  });

  describe.each(ALL_PATHS.map((p) => [p] as const))('%s', (path) => {
    const element = renderPath(path);
    if (!element) throw new Error(`Missing element for ${path}`);
    const markup = renderToStaticMarkup(element);

    it('has exactly one <h1> and never skips a heading level', () => {
      expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
      const levels = [...markup.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
      expect(levels[0]).toBe(1);
      let maxSeen = levels[0];
      for (const level of levels.slice(1)) {
        expect(level).toBeLessThanOrEqual(maxSeen + 1);
        maxSeen = Math.max(maxSeen, level);
      }
    });

    it('is visible without JS, includes French lang="fr", and a PracticePanel CTA', () => {
      expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
      expect(markup).toContain('lang="fr"');
      expect(markup).toContain('Start practising free');
    });

    it('only links to valid existing or /abbreviations routes', () => {
      const known = new Set([
        ...ROUTES.filter((r) => r.kind !== 'dynamic' && r.kind !== 'dev-only').map((r) => r.path),
        ...ALL_PATHS,
      ]);
      const hrefs = [...markup.matchAll(/href="(\/[^"#?]*)/g)].map((m) => decode(m[1]));
      expect(hrefs.length).toBeGreaterThan(3);
      for (const href of hrefs) {
        expect(known.has(href), `${path} links to unexpected ${href}`).toBe(true);
      }
    });

    it('has a visible breadcrumb matching its BreadcrumbList JSON-LD', () => {
      const crumbs = getSeoForPath(path)!.jsonLd!.find(
        (b) => b['@type'] === 'BreadcrumbList',
      ) as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav).not.toBe('');
      for (const item of crumbs.itemListElement) {
        expect(textOf(nav)).toContain(item.name);
      }
    });
  });
});
