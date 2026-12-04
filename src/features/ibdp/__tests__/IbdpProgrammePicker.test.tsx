// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('../../../context/AppContext', async () => ({ useApp: (await import('./testStore')).useStoreApp }));

import { IbdpProgrammePicker } from '../IbdpProgrammePicker';
import { loadReducer, resetStore, dispatchLog } from './testStore';

beforeAll(loadReducer);
beforeEach(() => { localStorage.clear(); resetStore(); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 3)); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('IbdpProgrammePicker', () => {
  it('shows only the programme choice while Cambridge is selected', () => {
    render(<IbdpProgrammePicker />);
    expect(screen.getByTestId('programme-igcse0520').getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByTestId('ibdp-session')).toBeNull();
  });

  it('choosing IB reveals level, the CEFR hint and a session list starting May 2027', () => {
    render(<IbdpProgrammePicker />);
    fireEvent.click(screen.getByTestId('programme-ibdp'));
    expect(screen.getByTestId('ibdp-level-SL')).toBeTruthy();
    expect(screen.getByTestId('ibdp-cefr-hint').textContent).toBe('Not sure? An IB-commissioned study suggests learners at CEFR A2–B1 can comfortably take SL, and B1–B2 HL (Language B guide, p.11). It is only a hint — choose what your school entered you for.');
    const options = Array.from(screen.getByTestId('ibdp-session').querySelectorAll('option')).map((o) => o.textContent);
    expect(options[1]).toBe('May 2027');
    expect(options).toContain('May 2029');
  });

  it('saves the profile once level and session are chosen; a ready session shows no notice', () => {
    render(<IbdpProgrammePicker />);
    fireEvent.click(screen.getByTestId('programme-ibdp'));
    fireEvent.click(screen.getByTestId('ibdp-level-HL'));
    fireEvent.change(screen.getByTestId('ibdp-session'), { target: { value: 'may-2028' } });
    expect(dispatchLog[dispatchLog.length - 1]).toEqual({ type: 'SET_IBDP_PROFILE', profile: { level: 'HL', session: { series: 'may', year: 2028 } } });
    expect(screen.queryByTestId('ibdp-not-covered')).toBeNull();
  });

  it('a May 2029 session is saved and the not-covered notice appears', () => {
    render(<IbdpProgrammePicker />);
    fireEvent.click(screen.getByTestId('programme-ibdp'));
    fireEvent.click(screen.getByTestId('ibdp-level-SL'));
    fireEvent.change(screen.getByTestId('ibdp-session'), { target: { value: 'may-2029' } });
    expect(screen.getByTestId('ibdp-not-covered').textContent).toMatch(/not covered here yet/);
    expect(dispatchLog[dispatchLog.length - 1]).toMatchObject({ type: 'SET_IBDP_PROFILE', profile: { session: { series: 'may', year: 2029 } } });
  });

  it('a passed saved session shows as "(passed)" and choosing a new one saves it', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: { level: 'SL', session: { series: 'may', year: 2026 } } });
    render(<IbdpProgrammePicker />);
    const select = screen.getByTestId('ibdp-session') as HTMLSelectElement;
    expect(select.options[select.selectedIndex].textContent).toBe('May 2026 (passed)');
    fireEvent.change(select, { target: { value: 'november-2027' } });
    expect(dispatchLog[dispatchLog.length - 1]).toEqual({ type: 'SET_IBDP_PROFILE', profile: { level: 'SL', session: { series: 'november', year: 2027 } } });
  });

  it('forceIb shows only level and session, whatever programme is saved', () => {
    render(<IbdpProgrammePicker forceIb />);
    expect(screen.queryByTestId('programme-ibdp')).toBeNull();
    expect(screen.getByTestId('ibdp-level-SL')).toBeTruthy();
    expect(screen.getByTestId('ibdp-session')).toBeTruthy();
  });
});
