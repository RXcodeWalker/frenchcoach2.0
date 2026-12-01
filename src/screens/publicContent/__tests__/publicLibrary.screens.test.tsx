import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ROUTES } from '../../../config/routes';
import { getPageSeo } from '../../../config/publicContentSeo';
import { PUBLIC_LIBRARY_HUB_PATHS, PUBLIC_LIBRARY_PAGE_PATHS } from '../../../data/seo/paths';
import { IDIOM_PAGES } from '../../../data/seo/idioms';
import { CULTURE_PAGES } from '../../../data/seo/culture';
import { publicContentElement } from '../registry';
import { IdiomPageView } from '../IdiomPageView';
import { CulturePageView } from '../CulturePageView';
import { IDIOMS_HUB_PATH, idiomPath } from '../../../data/seo/pathConstants';

const ALL_LIBRARY_PATHS = [...PUBLIC_LIBRARY_HUB_PATHS, ...PUBLIC_LIBRARY_PAGE_PATHS];

const render = (path: string): string => {
  const element = publicContentElement(path);
  if (!element) throw new Error(`no page for ${path}`);
  return renderToStaticMarkup(element);
};

const decode = (s: string) =>
  s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

describe('public library pages (idioms and culture)', () => {
  it('renders every library path from routes data', () => {
    for (const p of ALL_LIBRARY_PATHS) expect(publicContentElement(p), p).toBeDefined();
    const generated = ROUTES.filter((r) => r.kind === 'generated').map((r) => r.path);
    for (const p of PUBLIC_LIBRARY_PAGE_PATHS) expect(generated).toContain(p);
  });

  describe.each(ALL_LIBRARY_PATHS.map((p) => [p] as const))('%s', (path) => {
    const markup = render(path);

    it('has exactly one <h1> and never skips a heading level', () => {
      expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
      const levels = [...markup.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
      let maxSeen = levels[0];
      for (const level of levels.slice(1)) {
        expect(level).toBeLessThanOrEqual(maxSeen + 1);
        maxSeen = Math.max(maxSeen, level);
      }
    });

    it('ships Start practising free and enough body copy', () => {
      expect(markup).toContain('Start practising free');
      expect(textOf(markup).split(' ').length).toBeGreaterThan(120);
    });

    it('only links to pages that exist', () => {
      const known = new Set(ROUTES.filter((r) => r.kind !== 'dynamic' && r.kind !== 'dev-only').map((r) => r.path));
      for (const m of markup.matchAll(/href="(\/[^"#?]*)/g)) {
        expect(known.has(decode(m[1])), `${path} links to ${m[1]}`).toBe(true);
      }
    });

    it('has a visible breadcrumb that matches its BreadcrumbList data', () => {
      const crumbs = getPageSeo(path)!.jsonLd!.find((b) => b['@type'] === 'BreadcrumbList') as unknown as {
        itemListElement: { name: string }[];
      };
      const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(nav).not.toBe('');
      for (const item of crumbs.itemListElement) expect(textOf(nav)).toContain(item.name);
    });
  });

  it('idiom leaves mark French with lang="fr" and show origin + example', () => {
    for (const idiom of IDIOM_PAGES) {
      const markup = renderToStaticMarkup(<IdiomPageView slug={idiom.slug} />);
      expect(markup).toContain('lang="fr"');
      expect(textOf(markup)).toContain(idiom.origin.slice(0, 40));
      expect(textOf(markup)).toContain(idiom.inContext.fr);
    }
  });

  it('culture leaves render every section heading', () => {
    for (const page of CULTURE_PAGES) {
      const markup = renderToStaticMarkup(<CulturePageView slug={page.slug} />);
      for (const section of page.sections) expect(markup).toContain(section.heading);
    }
  });

  it('unknown idiom slug links back to the hub', () => {
    expect(renderToStaticMarkup(<IdiomPageView slug="nope" />)).toContain(`href="${IDIOMS_HUB_PATH}"`);
  });

  it('slang pages mention exam register in the static HTML', () => {
    const markup = render(idiomPath('ouf'));
    expect(textOf(markup).toLowerCase()).toMatch(/exam|register|polite/);
  });
});