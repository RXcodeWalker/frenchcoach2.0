import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '../../../../config/routes';
import { getSeoForPath, HUB_PATH, LEAF_PATHS, VOCAB_TOPICS } from '../../../../data/reference/words';
import { HubScreen, renderPath, ROUTE_PATTERN, WordTopicView } from '../index';

const ALL_PATHS = [HUB_PATH, ...LEAF_PATHS];

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

const knownPaths = new Set<string>([
  ...ROUTES.filter((r) => r.kind !== 'dynamic' && r.kind !== 'dev-only').map((r) => r.path),
  ...ALL_PATHS,
]);

describe('Vocabulary Atlas screens (SSR / prerender)', () => {
  it('exports the expected route pattern and renders hub + all 16 topics cleanly', () => {
    expect(ROUTE_PATTERN).toBe('/words/:topic');
    expect(renderPath(HUB_PATH)).toBeDefined();
    for (const p of LEAF_PATHS) expect(renderPath(p), p).toBeDefined();
    expect(renderPath('/words/unknown-topic')).toBeUndefined();
    expect(renderPath('/other')).toBeUndefined();
  });

  describe.each(ALL_PATHS.map((p) => [p] as const))('%s', (path) => {
    const element = renderPath(path);
    if (!element) throw new Error(`missing renderPath for ${path}`);
    const markup = renderToStaticMarkup(element);
    const text = textOf(markup);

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

    it('is visible without JS, includes CTA, French markup, and guest mastery fallback', () => {
      expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
      expect(markup).toContain('Start practising free');
      expect(markup).toContain('lang="fr"');
      expect(text).toContain('Guest / Not tracked yet');
    });

    it('only links to known pages and renders a matching breadcrumb', () => {
      const hrefs = [...markup.matchAll(/href="(\/[^"#?]*)/g)].map((m) => decode(m[1]));
      expect(hrefs.length).toBeGreaterThan(3);
      for (const href of hrefs) {
        expect(knownPaths.has(href), `${path} links to unknown path ${href}`).toBe(true);
      }

      const crumbs = getSeoForPath(path)!.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav).not.toBe('');
      for (const item of crumbs.itemListElement) {
        expect(textOf(nav)).toContain(item.name);
      }
    });

    it('contains no banned product/exam claims', () => {
      const banned = [
        /Leagues?\b/, /Daily Challenge/, /Study Groups/, /Boss Battle/, /Speaking Arena/, /Rapid Fire/,
        /Word Drop/, /Speed Speaking/, /Whisper/,
        /predicts? your grade/i, /guarantee/i, /official (cambridge )?(mark|grade|score)/i,
      ];
      for (const re of banned) {
        expect(text, `${path} matched ${re}`).not.toMatch(re);
      }
    });
  });

  it('renders every topic link on the hub and every word entry on topic pages', () => {
    const hubHtml = renderToStaticMarkup(<HubScreen />);
    for (const topic of VOCAB_TOPICS) {
      expect(hubHtml).toContain(`href="/words/${topic.slug}"`);
    }

    const schoolTopic = VOCAB_TOPICS.find((t) => t.slug === 'school-studies')!;
    const schoolText = textOf(renderToStaticMarkup(<WordTopicView slug="school-studies" />));
    for (const w of schoolTopic.words) {
      expect(schoolText).toContain(w.fr);
      expect(schoolText).toContain(w.en);
      expect(schoolText).toContain(w.ipa);
      expect(schoolText).toContain(w.exampleFr);
      expect(schoolText).toContain(w.speakingQuestions[0].fr);
    }
  });

  it('renders a clean not-found state for an unknown topic slug', () => {
    const markup = renderToStaticMarkup(<WordTopicView slug="non-existent" />);
    expect(markup).toContain('Vocabulary topic not found');
    expect(markup).toContain('href="/words"');
  });
});
