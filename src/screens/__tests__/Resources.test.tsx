// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Resources } from '../Resources';
import { setStorageScope } from '../../services/persistence/storage';
import { recordRecentResource } from '../../services/resources/recentResources';

vi.mock('../../components/TopContextBar', () => ({
  TopContextBar: ({ title, onBack, backLabel }: { title: string; onBack?: () => void; backLabel?: string }) => (
    <header>
      <h1>{title}</h1>
      {onBack && (
        <button type="button" onClick={onBack}>
          {backLabel ?? 'Back'}
        </button>
      )}
    </header>
  ),
}));

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  localStorage.clear();
  setStorageScope('user-1');
});

function renderResources() {
  return render(
    <MemoryRouter initialEntries={['/resources']}>
      <Routes>
        <Route path="/" element={<p>App Home Screen</p>} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/grammar" element={<p>Grammar Hub Screen</p>} />
        <Route path="/welcome" element={<p>Welcome Preview Screen</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Resources screen', () => {
  it('renders smart recommendations, category filters, and navigates cleanly', () => {
    renderResources();

    expect(screen.getByText('Guides & Library')).toBeTruthy();
    expect(screen.getByText('Suggested for your focus')).toBeTruthy();
    expect(screen.getByTestId('resource-tile-grammar')).toBeTruthy();
    expect(screen.getByTestId('resource-tile-etiquette')).toBeTruthy();

    fireEvent.click(screen.getByTestId('resource-tile-grammar'));
    expect(screen.getByText('Grammar Hub Screen')).toBeTruthy();
  });

  it('filters resources via search and supports opening the welcome overview', () => {
    renderResources();

    const search = screen.getByTestId('resources-search');
    fireEvent.change(search, { target: { value: 'liaison' } });

    expect(screen.getByText('French Liaison Checker')).toBeTruthy();
    expect(screen.queryByText('Suggested for your focus')).toBeNull();

    fireEvent.click(screen.getByTestId('resources-open-welcome'));
    expect(screen.getByText('Welcome Preview Screen')).toBeTruthy();
  });

  it('shows and clears recently viewed resources', () => {
    recordRecentResource({ path: '/grammar', title: 'Grammar Academy', group: 'Reference & Library' });
    renderResources();

    expect(screen.getByText('Continue reading')).toBeTruthy();
    fireEvent.click(screen.getByText('Clear'));
    expect(screen.queryByText('Continue reading')).toBeNull();
  });
});
