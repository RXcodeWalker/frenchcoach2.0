import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { Screen } from '../types';
import { BarChart3, BookMarked, BookOpen, Compass, GraduationCap, Home, Keyboard, Library, MessageSquare, Sprout, User } from 'lucide-react';
import { requestShortcutHelp } from '../lib/keyboardShortcuts';
import { useShellChrome } from './layout/shellChrome';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { isIbLearner } from '../features/ibdp/profile';
import { ContactDialog } from '../features/contact/ContactDialog';

type NavItem = { id: Screen; label: string; Icon: typeof Home };

// Launch scope (src/config/launchScope.ts): the five core destinations plus Explore, the hub for every other mode.
const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'learn', label: 'Learn', Icon: BookOpen },
  { id: 'exam', label: 'Exam', Icon: GraduationCap },
  { id: 'explore', label: 'Explore', Icon: Compass },
  { id: 'progress', label: 'Progress', Icon: BarChart3 },
  { id: 'profile', label: 'Profile', Icon: User },
];

const JUNIOR_TAB: NavItem = { id: 'junior', label: 'Junior', Icon: Sprout };

// IB Diploma French B replaces the Exam tab for an exam-track learner on that programme (ADR 0019).
const IB_TAB: NavItem = { id: 'ib', label: 'IB French B', Icon: BookMarked };

/** Junior wins over the IB programme, which wins over the default Exam tab. */
function navItems(juniorTab: boolean, ibTab = false): NavItem[] {
  if (juniorTab) return NAV_ITEMS.map(item => (item.id === 'exam' ? JUNIOR_TAB : item));
  return ibTab ? NAV_ITEMS.map(item => (item.id === 'exam' ? IB_TAB : item)) : NAV_ITEMS;
}

const toPath = (id: Screen): string => id === 'home' ? '/' : `/${id}`;

/** Which item is active for a path: Home only on `/`, the rest by prefix (the notebook belongs to Learn). */
function activeNavIndex(pathname: string, items: readonly NavItem[]): number {
  if (pathname === '/') return 0;
  if (pathname.startsWith('/notebook')) return 1;
  return items.findIndex(item => item.id !== 'home' && pathname.startsWith(toPath(item.id)));
}

const RAIL_ITEM = 64;
const RAIL_GAP = 4;

/**
 * Desktop: an 88px rail — logo, then six 64px items (20px icon over a 12/600
 * label). Mobile: a bottom dock of the same six items at 56px. In both, one
 * action-soft pill slides to the active item (the `slide` motion).
 */
export function SideRail({ keyHint = true }: { /** Show the `?` key in the keyboard button's tooltip (off where no key is bound: the exam chooser). */ keyHint?: boolean } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { dockHidden } = useShellChrome();
  const { user } = useAuth();
  const { state } = useApp();
  const items = navItems(state.learnerTrack === 'junior', isIbLearner(state));
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const active = activeNavIndex(location.pathname, items);

  const itemClass = (on: boolean) =>
    `relative flex flex-col items-center justify-center gap-1 rounded-control text-[12px] font-semibold leading-tight
     transition-colors duration-state ease-smooth ${on ? 'text-action-text' : 'text-ink-subtle hover:text-ink-muted'}`;

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed left-0 top-0 bottom-0 z-50 hidden w-[88px] flex-col items-center gap-6 border-r border-hairline bg-surface px-2 py-4 md:flex"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-control bg-action text-[22px] font-semibold leading-none text-action-ink">
          F
        </div>
        <div className="relative flex w-full flex-col" style={{ gap: RAIL_GAP }}>
          {active >= 0 && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 rounded-control bg-action-soft transition-transform duration-slide ease-slide"
              style={{ height: RAIL_ITEM, transform: `translateY(${active * (RAIL_ITEM + RAIL_GAP)}px)` }}
            >
              <span className="absolute -left-2 top-[22px] h-5 w-[3px] rounded-r-[3px] bg-action" />
            </span>
          )}
          {items.map(({ id, label, Icon }, i) => (
            <button
              key={id}
              type="button"
              onClick={() => navigate(toPath(id))}
              data-tour={`nav-${id}`}
              aria-current={i === active ? 'page' : undefined}
              className={`${itemClass(i === active)} w-full`}
              style={{ height: RAIL_ITEM }}
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => navigate('/resources')}
          aria-label="Guides & Reference Library"
          title="Guides & Reference Library (g then r)"
          data-testid="rail-resources"
          className={`mt-auto flex h-10 w-10 items-center justify-center rounded-control transition-colors duration-state ease-smooth ${
            location.pathname === '/resources' ? 'bg-action-soft text-action-text' : 'text-ink-subtle hover:text-ink-muted'
          }`}
        >
          <Library size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setFeedbackOpen(true)}
          aria-label="Send feedback"
          title="Send feedback"
          data-testid="rail-send-feedback"
          className="-mt-4 flex h-10 w-10 items-center justify-center rounded-control text-ink-subtle transition-colors duration-state ease-smooth hover:text-ink-muted"
        >
          <MessageSquare size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={requestShortcutHelp}
          aria-label="Keyboard shortcuts"
          title={keyHint ? 'Keyboard shortcuts (?)' : 'Keyboard shortcuts'}
          className="-mt-4 flex h-10 w-10 items-center justify-center rounded-control text-ink-subtle transition-colors duration-state ease-smooth hover:text-ink-muted"
        >
          <Keyboard size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </nav>
      <ContactDialog
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        defaultEmail={user?.email}
        route={location.pathname}
      />

      {!dockHidden && (
        <nav
          aria-label="Main"
          className="fixed bottom-0 left-0 right-0 z-50 border-t border-hairline bg-surface px-2 pt-1.5 md:hidden"
          style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}
        >
          <div className="relative grid grid-cols-6 gap-1">
            {active >= 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 h-14 rounded-control bg-action-soft transition-transform duration-slide ease-slide"
                style={{ width: `calc((100% - ${(items.length - 1) * 4}px) / ${items.length})`, transform: `translateX(calc(${active * 100}% + ${active * 4}px))` }}
              />
            )}
            {items.map(({ id, label, Icon }, i) => (
              <button
                key={id}
                type="button"
                onClick={() => navigate(toPath(id))}
                data-tour={`nav-${id}`}
                aria-current={i === active ? 'page' : undefined}
                className={`${itemClass(i === active)} h-14`}
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
