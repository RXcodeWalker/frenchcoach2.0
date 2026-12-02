import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Radio } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * The Classe Live host area (`/teach/live/*`): signed-in accounts only — any account can host, a
 * teacher invite is not needed (a teacher shows it to the next teacher). Outside the learner shell
 * like the teacher dashboard. The board itself (`/teach/live/game/:id`) renders full screen,
 * without this header.
 */
export function LiveHostLayout() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return (
    <div className="min-h-screen bg-bg text-ink overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-hairline bg-surface">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-3 px-4">
          <Link to="/teach/live" className="flex items-center gap-2 text-section text-ink">
            <Radio size={18} aria-hidden="true" />
            Classe Live
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/teach" className="text-label text-ink-muted hover:text-ink">
              Teacher area
            </Link>
            <Link to="/" className="hidden text-label text-ink-muted hover:text-ink sm:inline">
              Learner app
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1120px] px-4 pb-16 pt-6">
        <Outlet />
      </main>
    </div>
  );
}

/** The board: signed in, no chrome at all. */
export function LiveBoardLayout() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return (
    <div className="min-h-screen bg-bg text-ink overflow-x-clip">
      <Outlet />
    </div>
  );
}
