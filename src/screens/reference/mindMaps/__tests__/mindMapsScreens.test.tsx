import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  HUB_PATH,
  LEAF_PATHS,
  MIND_MAP_TOPICS,
  getSeoForPath,
  mindMapPath,
} from '../../../../data/reference/mindMaps';
import { HubScreen, ROUTE_PATTERN, renderPath } from '../index';
import { MindMapTopicScreen } from '../MindMapTopicScreen';

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

const BANNED = [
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
  /exactly like (the )?cambridge/i,
  /official (cambridge )?(mark|grade|score)/i,
];

describe('French Topic Mind Maps screens (SSR & prerender)', () => {
  const allPaths = [HUB_PATH, ...LEAF_PATHS];

  it('exports the expected route pattern and resolves all hub and leaf paths', () => {
    expect(ROUTE_PATTERN).toBe('/mind-maps/:topic');
    for (const path of allPaths) {
      expect(renderPath(path), path).toBeDefined();
    }
    expect(renderPath('/mind-maps/non-existent')).toBeUndefined();
    expect(renderPath('/grammar')).toBeUndefined();
  });

  it('renders the hub with links to all 12 topics, single h1, and CTA', () => {
    const markup = renderToStaticMarkup(<HubScreen />);
    expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
    expect(markup).toContain('Start practising free');
    for (const topic of MIND_MAP_TOPICS) {
      expect(markup).toContain(`href="${mindMapPath(topic.slug)}"`);
    }
  });

  describe.each(allPaths.map((p) => [p] as const))('%s', (path) => {
    const markup = renderToStaticMarkup(renderPath(path)!);
    const text = textOf(markup);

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

    it('is visible without JS and includes the free-start CTA', () => {
      expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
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

    it('contains no banned feature names or marking promises', () => {
      for (const re of BANNED) {
        expect(text).not.toMatch(re);
      }
    });
  });

  it('renders every leaf page with an interactive SVG mind map, audio buttons, branch list, and sentence builder', () => {
    for (const topic of MIND_MAP_TOPICS) {
      const markup = renderToStaticMarkup(<MindMapTopicScreen slug={topic.slug} />);
      const text = textOf(markup);
      expect(markup).toContain('<svg');
      expect(markup).toContain('viewBox="0 0 960 640"');
      expect(markup).toContain('lang="fr"');
      expect(markup).toContain('Listen');
      expect(text).toContain('All four branches');
      expect(text).toContain('Build a sentence from the mind map');
      expect(text).toContain(topic.branches.nouns[0].fr);
      expect(text).toContain(topic.branches.opinions[0].fr);
    }
  });

  it('renders a clean not-found page for unknown slugs linking back to /mind-maps', () => {
    const markup = renderToStaticMarkup(<MindMapTopicScreen slug="unknown-mind-map" />);
    expect(markup).toContain('Topic mind map not found');
    expect(markup).toContain(`href="${HUB_PATH}"`);
  });
});
