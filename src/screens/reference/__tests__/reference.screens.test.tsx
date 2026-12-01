import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ROUTES } from '../../../config/routes';
import { getPageSeo } from '../../../config/publicContentSeo';
import {
  ALL_REFERENCE_PATHS,
  REFERENCE_GENERATED_PATHS,
  REFERENCE_PUBLIC_PATHS,
} from '../../../data/seo/referencePaths';
import { referenceElement } from '../registry';

const cache = new Map<string, string>();
const render = (path: string): string => {
  const hit = cache.get(path);
  if (hit !== undefined) return hit;
  const element = referenceElement(path);
  if (!element) throw new Error(`no reference page for ${path}`);
  const markup = renderToStaticMarkup(element);
  cache.set(path, markup);
  return markup;
};

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

describe('Reference & Library pages (static prerender output)', () => {
  it('renders a page for every reference path, and matches ROUTES', () => {
    for (const p of ALL_REFERENCE_PATHS) expect(referenceElement(p), p).toBeDefined();
    expect(referenceElement('/grammar/no-such-point')).toBeUndefined();
    expect(referenceElement('/igcse-french-speaking')).toBeUndefined();

    const routePaths = new Set(ROUTES.map((r) => r.path));
    for (const p of REFERENCE_PUBLIC_PATHS) expect(routePaths.has(p), p).toBe(true);

    const generated = ROUTES.filter(
      (r) => r.kind === 'generated' && !r.path.startsWith('/igcse-french-speaking/'),
    ).map((r) => r.path);
    expect(generated.sort()).toEqual([...REFERENCE_GENERATED_PATHS].sort());
  });

  describe.each(ALL_REFERENCE_PATHS.map((p) => [p] as const))('%s', (path) => {
    const markup = render(path);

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

    it('is fully visible without JavaScript and ships a free-start call to action', () => {
      expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
      expect(markup).toContain('Start practising free');
    });

    it('only links to pages that exist', () => {
      const known = new Set(ROUTES.filter((r) => r.kind !== 'dynamic' && r.kind !== 'dev-only').map((r) => r.path));
      const hrefs = [...markup.matchAll(/href="(\/[^"#?]*)/g)].map((m) => decode(m[1]));
      expect(hrefs.length).toBeGreaterThan(5);
      for (const href of hrefs) expect(known.has(href), `${path} links to ${href}`).toBe(true);
    });

    it('has a visible breadcrumb that matches its BreadcrumbList data', () => {
      const crumbs = getPageSeo(path)!.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav, 'a visible breadcrumb').not.toBe('');
      for (const item of crumbs.itemListElement) expect(textOf(nav), item.name).toContain(item.name);
    });
  });

  it('does not advertise hidden or unbuilt features, and makes no marking promises', () => {
    const banned = [
      /Leagues?\b/, /Daily Challenge/, /Study Groups/, /Boss Battle/, /Speaking Arena/, /Rapid Fire/,
      /Word Drop/, /Speed Speaking/, /Whisper/,
      /predicts? your grade/i, /guarantee/i, /exactly like (the )?cambridge/i, /official (cambridge )?(mark|grade|score)/i,
    ];
    for (const p of ALL_REFERENCE_PATHS) {
      const text = textOf(render(p));
      for (const re of banned) expect(text, `${p} matches ${re}`).not.toMatch(re);
    }
  }, 15_000);
});
