import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HUB_PATH, LEAF_PATHS, getSeoForPath } from '../../../../data/reference/etiquette';
import { EtiquettePageView, ROUTE_PATTERN, renderPath } from '../index';

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

const ALL_PATHS = [HUB_PATH, ...LEAF_PATHS];

const BANNED_COPY = [
  /\bLeagues\b/,
  /\bDaily Challenge\b/,
  /\bStudy Groups\b/,
  /\bBoss Battle\b/,
  /\bSpeaking Arena\b/,
  /\bRapid Fire\b/,
  /\bWord Drop\b/,
  /\bSpeed Speaking\b/,
  /\bWhisper\b/,
  /\bguarantee\b/i,
  /\bpredicts your grade\b/i,
  /\bofficial Cambridge\b/i,
];

describe('etiquette reference screens (SSR)', () => {
  it('exposes the expected route pattern and returns undefined for unknown paths', () => {
    expect(ROUTE_PATTERN).toBe('/etiquette/:slug');
    expect(renderPath('/etiquette/unknown-situation')).toBeUndefined();
    expect(renderPath('/culture')).toBeUndefined();
  });

  it('renders a helpful not-found state for unknown slugs', () => {
    const markup = renderToStaticMarkup(<EtiquettePageView slug="unknown-slug" />);
    expect(markup).toContain('Etiquette guide not found');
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

    it('is visible without JS, marks French text with lang="fr", and ships a PracticePanel CTA', () => {
      expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
      expect(markup).toContain('lang="fr"');
      expect(markup).toContain('Start practising free');
    });

    it('has a visible breadcrumb matching its BreadcrumbList JSON-LD', () => {
      const crumbs = getSeoForPath(path)!.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav).not.toBe('');
      for (const item of crumbs.itemListElement) {
        expect(textOf(nav)).toContain(item.name);
      }
    });

    it('contains no banned copy', () => {
      const text = textOf(markup);
      for (const pattern of BANNED_COPY) {
        expect(text).not.toMatch(pattern);
      }
    });
  });
});
