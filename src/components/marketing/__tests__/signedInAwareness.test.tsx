// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteHeader } from '../SiteHeader';
import { MarketingLayout } from '../../layout/MarketingLayout';
import { PracticePanel } from '../../../screens/publicContent/parts';
import { enterGuestMode, exitGuestMode } from '../../../hooks/useGuestMode';

const authMock = vi.hoisted(() => ({
  user: null as { id: string } | null,
}));

vi.mock('../../../context/AuthContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../context/AuthContext')>();
  return {
    ...actual,
    useOptionalAuth: () => (authMock.user ? { user: authMock.user } : null),
  };
});

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  localStorage.clear();
  exitGuestMode();
  authMock.user = null;
});

describe('signed-in awareness on public resource and marketing shells', () => {
  it('shows Sign in and Get started when signed out', () => {
    render(
      <MemoryRouter>
        <SiteHeader currentPath="/grammar" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Sign in' }).getAttribute('href')).toBe('/login');
    expect(screen.getByRole('button', { name: /Get started/i })).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'FAQ' })[0].getAttribute('href')).toBe('/#faq');
  });

  it('shows Resources, App Home, and /welcome anchors when signed in', () => {
    authMock.user = { id: 'user-1' };
    render(
      <MemoryRouter>
        <SiteHeader currentPath="/grammar" />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Resources' }).getAttribute('href')).toBe('/resources');
    expect(screen.getByRole('link', { name: 'App Home' }).getAttribute('href')).toBe('/');
    expect(screen.getAllByRole('link', { name: 'FAQ' })[0].getAttribute('href')).toBe('/welcome#faq');
  });

  it('switches MarketingLayout footer CTAs and PracticePanel away from guest-start when signed in or in guest mode', () => {
    enterGuestMode();
    render(
      <MemoryRouter>
        <MarketingLayout route="/grammar" breadcrumb={[{ label: 'Home', href: '/' }, { label: 'Grammar Academy' }]}>
          <PracticePanel heading="Practise now" body="Try speaking" button="Open Learn" cta="topic_page_start" to="/learn?topic=school" />
        </MarketingLayout>
      </MemoryRouter>,
    );

    expect(screen.getAllByRole('link', { name: /Back to App Home/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /All resources/i }).length).toBeGreaterThan(0);
    const practiceLink = screen.getByRole('link', { name: 'Open Learn' });
    expect(practiceLink.getAttribute('href')).toBe('/learn?topic=school');
    // Breadcrumb root redirects signed-in learners to /resources instead of Home.
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' }).textContent).toContain('Resources');
  });
});
