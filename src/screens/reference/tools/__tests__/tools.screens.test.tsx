import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HUB_PATH, LEAF_PATHS, getSeoForPath } from '../../../../data/reference/tools';
import { renderPath } from '../index';

const ALL_PATHS = [HUB_PATH, ...LEAF_PATHS];

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

describe('tools screens (SSR / prerender)', () => {
  it('renders every tools path and returns undefined for unknown paths', () => {
    for (const path of ALL_PATHS) {
      expect(renderPath(path), path).toBeDefined();
    }
    expect(renderPath('/tools/nonexistent')).toBeUndefined();
  });

  describe.each(ALL_PATHS.map((p) => [p] as const))('%s', (path) => {
    const markup = renderToStaticMarkup(renderPath(path)!);

    it('has exactly one <h1> and never skips heading levels', () => {
      expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
      const levels = [...markup.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
      expect(levels[0]).toBe(1);
      let maxSeen = levels[0];
      for (const level of levels.slice(1)) {
        expect(level).toBeLessThanOrEqual(maxSeen + 1);
        maxSeen = Math.max(maxSeen, level);
      }
    });

    it('is visible without JavaScript and includes PracticePanel CTA', () => {
      expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
      expect(markup).toContain('Start practising free');
    });

    it('has a visible breadcrumb matching BreadcrumbList JSON-LD', () => {
      const seo = getSeoForPath(path)!;
      const crumbs = seo.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav).not.toBe('');
      for (const item of crumbs.itemListElement) {
        expect(textOf(nav), item.name).toContain(item.name);
      }
    });
  });
});
