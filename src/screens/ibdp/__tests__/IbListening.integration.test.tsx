// @vitest-environment jsdom
// The screen's results with the REAL sets and the REAL checker (no mocks of either).
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../../context/AppContext', async () => ({ useApp: (await import('../../../features/ibdp/__tests__/testStore')).useStoreApp }));
vi.mock('../../../components/TopContextBar', () => ({ TopContextBar: ({ title }: { title: string }) => <header>{title}</header> }));
vi.mock('../../../lib/useBackHandler', () => ({ useBackHandler: () => {} }));
vi.mock('../../../features/ibdp/paper2/player', async () => {
  const actual = await vi.importActual<typeof import('../../../features/ibdp/paper2/player')>('../../../features/ibdp/paper2/player');
  return { ...actual, playListeningText: vi.fn(() => new Promise(() => {})), stopListening: vi.fn() };
});

import { IbListening } from '../IbListening';
import { listeningSetsFor } from '../../../data/ibdp/listeningSets';
import { loadReducer, resetStore } from '../../../features/ibdp/__tests__/testStore';

beforeAll(loadReducer);
beforeEach(() => resetStore({ examProgramme: 'ibdp', ibdpProfile: { level: 'SL', session: { series: 'may', year: 2028 } } }));
afterEach(cleanup);

const view = () => render(
  <MemoryRouter initialEntries={['/ib/listening']}>
    <Routes>
      <Route path="/ib/listening" element={<IbListening />} />
      <Route path="/ib" element={<div />} />
    </Routes>
  </MemoryRouter>,
);

function start() {
  view();
  fireEvent.click(screen.getByTestId('listening-mode-practice'));
  fireEvent.click(screen.getByTestId('listening-start'));
}

describe('IbListening results with the real set and checker', () => {
  it('answering every item with its key scores the whole set', () => {
    const set = listeningSetsFor('SL')[0];
    start();
    for (const t of set.texts) {
      for (const item of t.items) {
        if (item.kind === 'short-answer' || item.kind === 'gap-fill') {
          fireEvent.change(screen.getByTestId(`answer-${item.id}`), { target: { value: item.appModel } });
        } else if (item.kind === 'multiple-choice-abc') {
          fireEvent.click(screen.getByTestId(`option-${item.id}-${item.answer}`));
        } else if (item.kind === 'who-says-what') {
          fireEvent.click(screen.getByTestId(`option-${item.id}-${item.answer}`));
        } else {
          for (const i of item.answer) fireEvent.click(screen.getByTestId(`option-${item.id}-${i}`));
        }
      }
    }
    fireEvent.click(screen.getByTestId('listening-check'));
    expect(screen.getByTestId('listening-total').textContent).toBe("25 of 25 on this app's answer key");
    // every item's answer line is highlighted in its transcript
    const first = set.texts[0];
    for (const item of first.items) for (const li of item.appLines) {
      expect(screen.getByTestId(`transcript-line-${first.id}-${li}`).getAttribute('data-highlight')).toBe('true');
    }
  });

  it('answering nothing scores 0', () => {
    start();
    fireEvent.click(screen.getByTestId('listening-check'));
    expect(screen.getByTestId('listening-total').textContent).toBe("0 of 25 on this app's answer key");
  });
});
