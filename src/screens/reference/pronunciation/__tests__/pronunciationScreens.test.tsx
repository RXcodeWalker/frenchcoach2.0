import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  HUB_PATH,
  LEAF_PATHS,
  PHONEMES,
  getSeoForPath,
  pronunciationSoundPath,
} from '../../../../data/reference/pronunciation';
import { HubScreen, ROUTE_PATTERN, renderPath } from '../index';
import { PhonemePageView } from '../PhonemePageView';

const ALL_PATHS = [HUB_PATH, ...LEAF_PATHS];

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

describe('Pronunciation Encyclopedia screens (SSR & prerender)', () => {
  it('exports the expected route pattern and renders every path in HUB_PATH + LEAF_PATHS', () => {
    expect(ROUTE_PATTERN).toBe('/pronunciation/:sound');
    for (const path of ALL_PATHS) {
      expect(renderPath(path), path).toBeDefined();
    }
    expect(renderPath('/pronunciation/nonexistent-sound')).toBeUndefined();
  });

  it('hub renders all 5 pronunciation sections and practice links', () => {
    const markup = renderToStaticMarkup(<HubScreen />);
    const text = textOf(markup);
    expect(text).toContain('Oral Vowels');
    expect(text).toContain('Nasal Vowels');
    expect(text).toContain('Semi-Vowels');
    expect(text).toContain('Consonants');
    expect(text).toContain('Liaison & Silent Letters');
    expect(markup).toContain('href="/learn/sounds"');
    expect(markup).toContain('href="/pronunciation-lab"');
    for (const p of PHONEMES) {
      expect(markup).toContain(`href="${pronunciationSoundPath(p.slug)}"`);
    }
  });

  describe.each(ALL_PATHS.map((p) => [p] as const))('%s', (path) => {
    const element = renderPath(path)!;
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

    it('is visible without JS and includes a Practice CTA', () => {
      expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
      expect(markup).toContain('Start practising free');
    });

    it('has a visible breadcrumb matching its BreadcrumbList JSON-LD', () => {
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

    it('does not contain banned feature names or marking promises', () => {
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
      const text = textOf(markup);
      for (const re of banned) {
        expect(text, `${path} matches ${re}`).not.toMatch(re);
      }
    });
  });

  it('every leaf page renders an inline SVG mouth diagram, minimal pairs, ear check, and French lang="fr" markup', () => {
    for (const p of PHONEMES) {
      const markup = renderToStaticMarkup(<PhonemePageView slug={p.slug} />);
      const text = textOf(markup);
      expect(text).toContain(p.ipa);
      expect(text).toContain('Minimal pairs');
      expect(text).toContain('Can you hear the difference?');
      expect(markup).toContain('<svg');
      expect(markup).toContain('role="img"');
      expect(markup).toContain('lang="fr"');
      expect(markup).toContain('href="/learn/sounds"');
      expect(markup).toContain('href="/pronunciation-lab"');
      if (p.articulation.nasalFlow) {
        expect(text).toContain('Nasal airflow');
      }
    }
  });

  it('renders a clean not-found page for unknown slugs linking back to /pronunciation', () => {
    const markup = renderToStaticMarkup(<PhonemePageView slug="unknown-sound" />);
    expect(markup).toContain('Sound not found');
    expect(markup).toContain(`href="${HUB_PATH}"`);
  });
});
