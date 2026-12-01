import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ROUTES } from '../../../config/routes';
import { getPageSeo } from '../../../config/publicContentSeo';
import { PUBLIC_TOOLS_PRERENDER_PATHS, publicToolsElement } from '../registry';

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

const render = (path: string): string => {
  const el = publicToolsElement(path);
  if (!el) throw new Error(`no page for ${path}`);
  return renderToStaticMarkup(el);
};

describe('public tools pages (prerender)', () => {
  it('renders every tool path', () => {
    for (const p of PUBLIC_TOOLS_PRERENDER_PATHS) expect(publicToolsElement(p), p).toBeDefined();
  });

  describe.each(PUBLIC_TOOLS_PRERENDER_PATHS.map((p) => [p] as const))('%s', (path) => {
    const markup = render(path);
    const text = textOf(markup);

    it('has one h1 and no skipped heading levels', () => {
      expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
      const levels = [...markup.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
      let max = levels[0];
      for (const l of levels.slice(1)) {
        expect(l).toBeLessThanOrEqual(max + 1);
        max = Math.max(max, l);
      }
    });

    it('ships Start practising free', () => {
      expect(markup).toContain('Start practising free');
    });

    it('only links to known routes', () => {
      const known = new Set(ROUTES.filter((r) => r.kind !== 'dynamic' && r.kind !== 'dev-only').map((r) => r.path));
      for (const m of markup.matchAll(/href="(\/[^"#?]*)/g)) {
        expect(known.has(decode(m[1])), `${path} → ${m[1]}`).toBe(true);
      }
    });

    it('matches breadcrumb JSON-LD', () => {
      const crumbs = getPageSeo(path)!.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav).not.toBe('');
      for (const item of crumbs.itemListElement) expect(textOf(nav)).toContain(item.name);
    });

    it('does not say wrong or guarantee', () => {
      expect(text.toLowerCase()).not.toMatch(/\bwrong\b/);
      expect(text).not.toMatch(/guarantee/i);
    });
  });
});