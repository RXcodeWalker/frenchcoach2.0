// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  HUB_PATH,
  LEAF_PATHS,
  READING_PASSAGES,
  getSeoForPath,
} from '../../../../data/reference/reading';
import {
  HubScreen,
  ROUTE_PATTERN,
  ReadingPassageView,
  renderPath,
} from '../index';

const ALL_PATHS = [HUB_PATH, ...LEAF_PATHS];

const decode = (s: string) =>
  s
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const textOf = (markup: string) => decode(markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function installSpeechMock() {
  const utterances: Array<{ text: string; lang: string; rate: number }> = [];
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => [{ lang: 'fr-FR', name: 'Amélie', localService: true } as SpeechSynthesisVoice],
    speak: vi.fn((u: { text: string; lang: string; rate: number }) => {
      synth.speaking = true;
      utterances.push(u);
    }),
    pause: vi.fn(() => {
      synth.paused = true;
    }),
    resume: vi.fn(() => {
      synth.paused = false;
    }),
    cancel: vi.fn(() => {
      synth.speaking = false;
      synth.paused = false;
    }),
  };

  class MockUtterance {
    text: string;
    lang = '';
    pitch = 1;
    rate = 1;
    voice: SpeechSynthesisVoice | null = null;
    onend: (() => void) | null = null;
    onerror: ((e: { error: string }) => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: MockUtterance });

  return { synth, utterances };
}

describe('Reading Room screens (SSR & contract)', () => {
  it('exports the expected route pattern and renderPath contract', () => {
    expect(ROUTE_PATTERN).toBe('/reading/:slug');
    for (const p of ALL_PATHS) expect(renderPath(p), p).toBeDefined();
    expect(renderPath('/reading/does-not-exist')).toBeUndefined();
    expect(renderPath('/listening')).toBeUndefined();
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

    it('is fully visible without JS, marks French as lang="fr", and ships Start practising free CTA', () => {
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
      for (const item of crumbs.itemListElement) expect(textOf(nav)).toContain(item.name);
    });

    it('contains no banned feature names or unverified grading claims', () => {
      const banned = [
        /Leagues?\b/, /Daily Challenge/, /Study Groups/, /Boss Battle/, /Speaking Arena/, /Rapid Fire/,
        /Word Drop/, /Speed Speaking/, /Whisper/, /predicts? your grade/i, /guarantee/i, /official (cambridge )?(mark|grade|score)/i,
      ];
      const text = textOf(markup);
      for (const re of banned) expect(text).not.toMatch(re);
    });
  });

  it('renders a helpful not-found page for unknown slugs', () => {
    const markup = renderToStaticMarkup(<ReadingPassageView slug="unknown-slug" />);
    expect(markup).toContain('Reading passage not found');
    expect(markup).toContain('href="/reading"');
  });
});

describe('Reading Room interactive features', () => {
  it('filters passages on the hub by CEFR level and category', () => {
    const { getByRole, getByText } = render(<HubScreen />);
    expect(getByText(`Showing ${READING_PASSAGES.length} of ${READING_PASSAGES.length} graded readers.`)).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'B1 · Intermediate' }));
    expect(getByText('Showing 5 of 15 graded readers.')).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'Culture' }));
    expect(getByText('Showing 3 of 15 graded readers.')).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'All levels' }));
    fireEvent.click(getByRole('button', { name: 'All topics' }));
    expect(getByText('Showing 15 of 15 graded readers.')).toBeTruthy();
  });

  it('supports tap-a-word dictionary lookup, pronunciation, read-aloud mode, translations, and quiz', () => {
    const { synth, utterances } = installSpeechMock();
    const { getByLabelText, getByRole, getAllByRole, getByText, queryByText } = render(
      <ReadingPassageView slug="une-journee-a-paris" />,
    );

    const drawer = getByLabelText('Dictionary look-up');

    // Tap a word token in the passage -> dictionary drawer updates
    const crêpeBtn = getAllByRole('button', { name: 'crêpe' })[0];
    fireEvent.click(crêpeBtn);
    expect(within(drawer).getByText('thin French pancake / crêpe')).toBeTruthy();
    expect(within(drawer).getByText('f. noun')).toBeTruthy();

    // Pronounce the tapped word
    fireEvent.click(within(drawer).getByRole('button', { name: 'Pronounce crêpe' }));
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(utterances[0].lang).toBe('fr-FR');
    expect(utterances[0].text).toBe('crêpe');

    // Close dictionary drawer
    fireEvent.click(within(drawer).getByRole('button', { name: 'Close dictionary look-up' }));
    expect(within(drawer).queryByText('thin French pancake / crêpe')).toBeNull();

    // Speed control + Read passage aloud
    fireEvent.click(getByRole('button', { name: '0.90x' }));
    fireEvent.click(getByRole('button', { name: 'Read passage aloud' }));
    expect(utterances[1].rate).toBeCloseTo(0.9);
    fireEvent.click(getByRole('button', { name: 'Stop read-aloud' }));
    expect(synth.cancel).toHaveBeenCalled();

    // Translation toggle
    expect(queryByText('The weather is nice and the sky is blue.')).toBeNull();
    fireEvent.click(getByRole('button', { name: 'Show translations' }));
    expect(getByText('The weather is nice and the sky is blue.')).toBeTruthy();

    // Comprehension check (3 questions)
    fireEvent.click(getByRole('button', { name: 'By metro' }));
    expect(getByText(/Correct!/)).toBeTruthy();
    expect(getByText('Score: 1 / 3')).toBeTruthy();
  });
});
