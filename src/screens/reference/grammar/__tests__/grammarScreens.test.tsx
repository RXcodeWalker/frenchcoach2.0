import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GRAMMAR_POINTS, HUB_PATH, LEAF_PATHS, getSeoForPath, grammarPath } from '../../../../data/reference/grammar';
import { renderPath } from '../index';
import { GrammarPointScreen } from '../GrammarPointScreen';

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

describe('Grammar Academy screens (SSR / prerender safety)', () => {
  const allPaths = [HUB_PATH, ...LEAF_PATHS];

  it('renders every hub and leaf path via renderPath and rejects unknown paths', () => {
    for (const path of allPaths) {
      expect(renderPath(path), path).toBeDefined();
    }
    expect(renderPath('/grammar/does-not-exist')).toBeUndefined();
    expect(renderPath('/words')).toBeUndefined();
  });

  it('renders the hub with links to all 120 grammar guides, single h1, and CTA', () => {
    const element = renderPath(HUB_PATH)!;
    const markup = renderToStaticMarkup(element);

    expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
    expect(markup).toContain('Start practising free');

    for (const point of GRAMMAR_POINTS) {
      expect(markup).toContain(`href="${grammarPath(point.slug)}"`);
    }
  });

  it('renders every leaf page with valid heading hierarchy, lang="fr", audio buttons, drill, quiz, and matching breadcrumb', () => {
    const banned = [
      /Leagues?\b/,
      /Daily Challenge/,
      /Study Groups/,
      /Boss Battle/,
      /Speaking Arena/,
      /Rapid Fire/,
      /Word Drop/,
      /Speed Speaking/,
      /Whisper/,
      /predicts? your grade/i,
      /guarantee/i,
      /official (cambridge )?(mark|grade|score)/i,
    ];

    for (const path of LEAF_PATHS) {
      const element = renderPath(path)!;
      const markup = renderToStaticMarkup(element);
      const text = textOf(markup);

      expect((markup.match(/<h1[\s>]/g) ?? []).length, path).toBe(1);
      const levels = [...markup.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
      expect(levels[0], path).toBe(1);
      let maxSeen = levels[0];
      for (const level of levels.slice(1)) {
        expect(level, path).toBeLessThanOrEqual(maxSeen + 1);
        maxSeen = Math.max(maxSeen, level);
      }

      expect(markup, path).not.toMatch(/opacity:\s*0(?!\.\d)/);
      expect(markup, path).toContain('lang="fr"');
      expect(markup, path).toContain('Start practising free');
      expect(markup, path).toContain('Listen');
      expect(text, path).toContain('Interactive speaking drill');
      expect(text, path).toContain('Quick-check mini-quiz');

      const crumbs = getSeoForPath(path)!.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav, `${path} breadcrumb`).not.toBe('');
      for (const item of crumbs.itemListElement) {
        expect(textOf(nav), `${path} crumb ${item.name}`).toContain(item.name);
      }

      for (const re of banned) {
        expect(text, `${path} matches ${re}`).not.toMatch(re);
      }
    }
  });

  it('renders a clean not-found state for unknown slugs', () => {
    const markup = renderToStaticMarkup(<GrammarPointScreen slug="unknown-grammar-point" />);
    expect(markup).toContain('Grammar guide not found');
    expect(markup).toContain('href="/grammar"');
  });
});
