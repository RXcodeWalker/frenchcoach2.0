import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  ALL_VERBS,
  HUB_PATH,
  LEAF_PATHS,
  getSeoForPath,
} from '../../../../data/reference/conjugate';
import {
  ConjugateVerbView,
  HubScreen,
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

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

describe('Conjugator SSR pages', () => {
  it('exports the expected screen contract and resolves hub + all leaf paths', () => {
    expect(ROUTE_PATTERN).toBe('/conjugate/:verb');
    expect(HubScreen).toBeDefined();
    expect(renderPath(HUB_PATH)).toBeDefined();
    for (const path of LEAF_PATHS) {
      expect(renderPath(path), path).toBeDefined();
    }
    expect(renderPath('/conjugate/no-such-verb')).toBeUndefined();
    expect(renderPath('/other')).toBeUndefined();
  });

  it('renders the hub with all verbs, valid heading hierarchy, breadcrumbs, and free CTA', () => {
    const markup = renderToStaticMarkup(renderPath(HUB_PATH)!);
    const text = textOf(markup);

    expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    const levels = [...markup.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    expect(levels[0]).toBe(1);
    let maxSeen = levels[0];
    for (const level of levels.slice(1)) {
      expect(level).toBeLessThanOrEqual(maxSeen + 1);
      maxSeen = Math.max(maxSeen, level);
    }

    expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
    expect(text).toContain('Start practising free');

    const crumbs = getSeoForPath(HUB_PATH)!.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
      itemListElement: { name: string }[];
    };
    const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav).not.toBe('');
    for (const item of crumbs.itemListElement) {
      expect(textOf(nav)).toContain(item.name);
    }

    for (const verb of ALL_VERBS) {
      expect(markup).toContain(`href="/conjugate/${verb.slug}"`);
      expect(text).toContain(verb.infinitive);
    }
  });

  describe.each(LEAF_PATHS.map((p) => [p] as const))('%s', (path) => {
    const markup = renderToStaticMarkup(renderPath(path)!);
    const text = textOf(markup);

    it('has exactly one <h1> and valid heading levels', () => {
      expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
      const levels = [...markup.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
      expect(levels[0]).toBe(1);
      let maxSeen = levels[0];
      for (const level of levels.slice(1)) {
        expect(level).toBeLessThanOrEqual(maxSeen + 1);
        maxSeen = Math.max(maxSeen, level);
      }
    });

    it('is visible without JS, includes Start practising free, and avoids banned claims', () => {
      expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
      expect(text).toContain('Start practising free');
      expect(text).not.toMatch(/\bLeagues?\b|Daily Challenge|Study Groups|Boss Battle|Speaking Arena|guarantee/i);
    });

    it('matches BreadcrumbList JSON-LD and renders French with lang="fr"', () => {
      const crumbs = getSeoForPath(path)!.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav).not.toBe('');
      for (const item of crumbs.itemListElement) {
        expect(textOf(nav)).toContain(item.name);
      }
      expect((markup.match(/lang="fr"/g) ?? []).length).toBeGreaterThanOrEqual(10);
    });

    it('includes all 7 tenses, futur proche, passé récent, audio buttons, and mini-drill', () => {
      expect(text).toContain('Présent');
      expect(text).toContain('Passé composé');
      expect(text).toContain('Imparfait');
      expect(text).toContain('Futur simple');
      expect(text).toContain('Conditionnel présent');
      expect(text).toContain('Impératif');
      expect(text).toContain('Subjonctif présent');
      expect(text).toContain('Futur proche');
      expect(text).toContain('Passé récent');
      expect(text).toContain('Test yourself on');
      expect(markup).toContain('aria-label="Listen to');
    });
  });

  it('renders a not-found state for unknown verbs linking back to /conjugate', () => {
    const markup = renderToStaticMarkup(<ConjugateVerbView slug="inexistant" />);
    expect(markup).toContain('Verb not found');
    expect(markup).toContain('href="/conjugate"');
  });
});
