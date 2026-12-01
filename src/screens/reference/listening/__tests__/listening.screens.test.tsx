// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  HUB_PATH,
  LEAF_PATHS,
  LISTENING_TRACKS,
  getSeoForPath,
} from '../../../../data/reference/listening';
import {
  HubScreen,
  ListeningTrackView,
  ROUTE_PATTERN,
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
  const utterances: Array<{ text: string; lang: string; pitch: number; rate: number; onend?: () => void }> = [];
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => [
      { lang: 'fr-FR', name: 'Amélie', localService: true } as SpeechSynthesisVoice,
      { lang: 'fr-FR', name: 'Thomas', localService: true } as SpeechSynthesisVoice,
    ],
    speak: vi.fn((u: { text: string; lang: string; pitch: number; rate: number; onend?: () => void }) => {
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

describe('Listening Library screens (SSR & contract)', () => {
  it('exports the expected route pattern and renderPath contract', () => {
    expect(ROUTE_PATTERN).toBe('/listening/:slug');
    for (const p of ALL_PATHS) expect(renderPath(p), p).toBeDefined();
    expect(renderPath('/listening/does-not-exist')).toBeUndefined();
    expect(renderPath('/reading')).toBeUndefined();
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
    const markup = renderToStaticMarkup(<ListeningTrackView slug="unknown-slug" />);
    expect(markup).toContain('Listening track not found');
    expect(markup).toContain('href="/listening"');
  });
});

describe('Listening Library interactive features', () => {
  it('filters tracks on the hub by CEFR level and format', () => {
    const { getByRole, getByText } = render(<HubScreen />);
    expect(getByText(`Showing ${LISTENING_TRACKS.length} of ${LISTENING_TRACKS.length} audio tracks.`)).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'A1 · Beginner' }));
    expect(getByText('Showing 5 of 15 audio tracks.')).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'Stories' }));
    expect(getByText('Showing 2 of 15 audio tracks.')).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'All levels' }));
    fireEvent.click(getByRole('button', { name: 'All formats' }));
    expect(getByText('Showing 15 of 15 audio tracks.')).toBeTruthy();
  });

  it('supports transcript toggle, English gloss toggle, speed control, and comprehension quiz', () => {
    const { synth, utterances } = installSpeechMock();
    const { getByRole, getByText, queryByText } = render(<ListeningTrackView slug="au-cafe" />);

    // Speed control
    const slowBtn = getByRole('button', { name: '0.75x' });
    fireEvent.click(slowBtn);
    expect(slowBtn.getAttribute('aria-pressed')).toBe('true');

    // Play audio
    fireEvent.click(getByRole('button', { name: 'Play' }));
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect(utterances[0].lang).toBe('fr-FR');
    expect(utterances[0].pitch).toBeCloseTo(0.92);
    expect(utterances[0].rate).toBeCloseTo(0.75 * 0.98);

    // Pause and Stop
    fireEvent.click(getByRole('button', { name: 'Pause' }));
    expect(synth.pause).toHaveBeenCalled();
    fireEvent.click(getByRole('button', { name: 'Stop playback' }));
    expect(synth.cancel).toHaveBeenCalled();

    // English gloss toggle
    expect(queryByText('Hello, madam! What would you like?')).toBeNull();
    fireEvent.click(getByRole('button', { name: 'Show English' }));
    expect(getByText('Hello, madam! What would you like?')).toBeTruthy();

    // Hide & reveal French transcript
    fireEvent.click(getByRole('button', { name: 'Hide transcript' }));
    expect(queryByText('Bonjour madame ! Vous désirez ?')).toBeNull();
    fireEvent.click(getByRole('button', { name: 'Reveal transcript' }));
    expect(getByText('Bonjour madame ! Vous désirez ?')).toBeTruthy();

    // Comprehension quiz instant feedback & reset
    fireEvent.click(getByRole('button', { name: 'A croissant' }));
    expect(getByText(/Correct!/)).toBeTruthy();
    expect(getByText('Score: 1 / 3')).toBeTruthy();

    fireEvent.click(getByRole('button', { name: 'Reset quiz' }));
    expect(queryByText('Score: 1 / 3')).toBeNull();
  });
});
