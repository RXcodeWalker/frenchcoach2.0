// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  HUB_PATH,
  LEAF_PATHS,
  PREPOSITION_PATTERNS,
  getPrepositionPatternBySlug,
  getSeoForPath,
  prepositionPath,
} from '../../../../data/reference/prepositions';
import { PrepositionDrill } from '../PrepositionDrill';
import { PrepositionPatternScreen } from '../PrepositionPatternScreen';
import { PrepositionsHubScreen } from '../PrepositionsHubScreen';
import { renderPath } from '../index';

vi.mock('../../../../services/tts/ttsService', () => ({
  TTS: {
    speak: vi.fn().mockResolvedValue(undefined),
    stop: vi.fn(),
  },
}));

const decode = (s: string) =>
  s
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const textOf = (markup: string) =>
  decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

afterEach(() => {
  cleanup();
});

describe('Prepositions & Verb-Case Atlas screens (SSR / prerender safety)', () => {
  const allPaths = [HUB_PATH, ...LEAF_PATHS];

  it('renders every hub and leaf path via renderPath and rejects unknown paths', () => {
    for (const path of allPaths) {
      expect(renderPath(path), path).toBeDefined();
    }
    expect(renderPath('/prepositions/unknown-pattern')).toBeUndefined();
    expect(renderPath('/grammar')).toBeUndefined();
  });

  it('renders the hub cleanly with links to all patterns, single h1, breadcrumb, and CTA', () => {
    const element = renderPath(HUB_PATH)!;
    const markup = renderToStaticMarkup(element);

    expect((markup.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    expect(markup).not.toMatch(/opacity:\s*0(?!\.\d)/);
    expect(markup).toContain('Start practising free');

    const crumbs = getSeoForPath(HUB_PATH)!.jsonLd!.find(
      (b) => b['@type'] === 'BreadcrumbList',
    ) as unknown as { itemListElement: { name: string }[] };
    const nav = markup.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/)?.[0] ?? '';
    expect(nav).not.toBe('');
    for (const item of crumbs.itemListElement) {
      expect(textOf(nav)).toContain(item.name);
    }

    for (const pattern of PREPOSITION_PATTERNS) {
      expect(markup).toContain(`href="${prepositionPath(pattern.slug)}"`);
    }
  });

  it('renders every leaf page with valid heading hierarchy, SVG diagram, audio buttons, drill, and matching breadcrumb', () => {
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
      expect(markup, path).toContain('<svg');
      expect(markup, path).toContain('Start practising free');
      expect(markup, path).toContain('Listen');
      expect(text, path).toContain('Visual mental model');
      expect(text, path).toContain('Interactive fill-in-the-blank drill');

      const crumbs = getSeoForPath(path)!.jsonLd!.find(
        (b) => b['@type'] === 'BreadcrumbList',
      ) as unknown as { itemListElement: { name: string }[] };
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
    const markup = renderToStaticMarkup(
      <PrepositionPatternScreen slug="no-such-preposition-pattern" />,
    );
    expect(markup).toContain('Preposition guide not found');
    expect(markup).toContain('href="/prepositions"');
  });
});

describe('Prepositions & Verb-Case Atlas interactive components', () => {
  it('filters patterns on the hub by search query, CEFR level, and category', () => {
    render(<PrepositionsHubScreen />);
    expect(screen.getByText(/Showing/i).textContent).toContain(
      String(PREPOSITION_PATTERNS.length),
    );

    const search = screen.getByPlaceholderText(/Search à, de, chez/i);
    fireEvent.change(search, { target: { value: 'téléphoner' } });
    expect(
      screen.getByText(
        'Verbs Followed by à (penser à, réussir à, jouer à, téléphoner à…)',
      ),
    ).toBeTruthy();
    expect(screen.queryByText('chez vs à: People, Homes & Professions vs Places')).toBeNull();

    fireEvent.change(search, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'B1' }));
    expect(
      screen.getByText(
        'Verbs That Change Meaning with à vs de (penser, jouer, manquer, servir)',
      ),
    ).toBeTruthy();

    fireEvent.change(search, { target: { value: 'zzzz-unknown' } });
    expect(screen.getByText(/No preposition guides match/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(
      screen.getByText('à vs de: Direction & Location vs Origin & Possession'),
    ).toBeTruthy();
  });

  it('checks clickable drill chips with instant feedback, audio trigger, and reset', () => {
    const pattern = getPrepositionPatternBySlug('countries-and-cities')!;
    render(<PrepositionDrill items={pattern.drill} />);

    expect(screen.getByText(/Score:/i).textContent).toContain(
      `0/${pattern.drill.length}`,
    );

    const group1 = screen.getByRole('group', {
      name: 'Choose preposition for sentence 1',
    });
    const auChip = Array.from(group1.querySelectorAll('button')).find(
      (btn) => btn.textContent === 'au',
    )!;
    fireEvent.click(auChip);

    expect(screen.getByText('Correct!')).toBeTruthy();
    expect(screen.getByText(/Score:/i).textContent).toContain(
      `1/${pattern.drill.length}`,
    );

    const group2 = screen.getByRole('group', {
      name: 'Choose preposition for sentence 2',
    });
    const wrongChip = Array.from(group2.querySelectorAll('button')).find(
      (btn) => btn.textContent === 'en',
    )!;
    fireEvent.click(wrongChip);
    expect(screen.getByText(/Not quite — answer: à/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reset drill' }));
    expect(screen.getByText(/Score:/i).textContent).toContain(
      `0/${pattern.drill.length}`,
    );
  });
});
