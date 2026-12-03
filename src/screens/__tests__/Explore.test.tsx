// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../components/TopContextBar', () => ({
  TopContextBar: ({ title }: { title: string }) => <header>{title}</header>,
}));

vi.mock('./explore/ExploreSkillTree', () => ({
  ExploreSkillTree: () => <div />,
}));

vi.mock('../../features/resources/ResourcesCatalogView', () => ({
  ResourcesCatalogView: () => <div />,
}));

import { Explore } from '../Explore';
import { CATEGORIES } from '../../data/features';

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }),
  });
});

afterEach(() => {
  cleanup();
});

describe('Explore', () => {
  it('renders open modes before coming soon modes in every category', () => {
    render(
      <MemoryRouter initialEntries={['/explore']}>
        <Explore />
      </MemoryRouter>,
    );

    for (const category of CATEGORIES) {
      const heading = screen.getByRole('heading', { name: category });
      const section = heading.closest('section');
      expect(section).not.toBeNull();

      const grid = section!.querySelector('.grid');
      expect(grid).not.toBeNull();
      const tiles = Array.from(grid!.children) as HTMLElement[];

      let seenLocked = false;
      for (const tile of tiles) {
        const isLocked = within(tile).queryByText('Coming soon') !== null;
        if (seenLocked) {
          expect(isLocked).toBe(true);
        }
        if (isLocked) {
          seenLocked = true;
        }
      }
    }
  });
});
