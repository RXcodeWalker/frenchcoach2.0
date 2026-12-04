// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';

const app = { state: { learnerTrack: 'exam', examProgramme: 'igcse0520' } as Record<string, unknown> };
vi.mock('../../context/AppContext', () => ({ useApp: () => app }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('../../features/contact/ContactDialog', () => ({ ContactDialog: () => null }));

import { SideRail } from '../Navigation';

function Where() { return <span data-testid="where">{useLocation().pathname}</span>; }
const view = () => render(<MemoryRouter initialEntries={['/']}><SideRail /><Where /></MemoryRouter>);
const labels = () => [...new Set(Array.from(document.querySelectorAll('[data-tour]')).map((b) => b.textContent))];

afterEach(cleanup);

describe('Navigation — Exam tab by programme', () => {
  it('IGCSE exam learners keep the Exam tab', () => {
    app.state = { learnerTrack: 'exam', examProgramme: 'igcse0520' };
    view();
    expect(labels()).toContain('Exam');
    expect(labels()).not.toContain('IB French B');
  });

  it('IB exam learners get "IB French B" in its place, pointing at /ib', () => {
    app.state = { learnerTrack: 'exam', examProgramme: 'ibdp' };
    view();
    expect(labels()).toEqual(['Home', 'Learn', 'IB French B', 'Explore', 'Progress', 'Profile']);
    fireEvent.click(screen.getAllByText('IB French B')[0]);
    expect(screen.getByTestId('where').textContent).toBe('/ib');
  });

  it('Junior still wins over the IB programme', () => {
    app.state = { learnerTrack: 'junior', examProgramme: 'ibdp' };
    view();
    expect(labels()).toContain('Junior');
    expect(labels()).not.toContain('IB French B');
  });
});
