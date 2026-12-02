import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Maximize, Minimize, Square, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useScreenWakeLock } from '../../lib/useScreenWakeLock';
import { playSfx } from '../../services/sound/sfx';
import {
  hostAdvance,
  hostEnd,
  hostErrorMessage,
  hostKick,
  hostSetLocked,
  hostState,
  LiveError,
  type Timed,
} from '../../services/classeLive/liveApi';
import { useLiveChannel } from '../../services/classeLive/useLiveChannel';
import { track } from '../../services/telemetry/telemetryService';
import { ServerClock } from '../../features/classeLive/clock';
import { formatCode } from '../../features/classeLive/parts';
import { FinalView, joinAddress, LobbyView, QuestionView, RevealView, ScoresView } from '../../features/classeLive/host/BoardViews';
import type { HostPlayer, HostState } from '../../features/classeLive/types';

/**
 * `/teach/live/game/:gameId` — the board the class sees on the projector. The database runs the
 * game; this screen asks it to move on (`live_host_advance`, with the version it last saw, so a
 * double click or a second tab never skips a phase), shows the result, and nudges the phones over
 * Realtime. It reveals a question on its own when time is up or everyone connected has answered.
 * A refresh picks the game up exactly where it was.
 */
export function LiveBoard() {
  const { gameId = '' } = useParams();
  const navigate = useNavigate();
  const clock = useMemo(() => new ServerClock(), []);
  const [state, setState] = useState<HostState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const inFlight = useRef(false);
  const again = useRef(false);

  useScreenWakeLock(true);

  const apply = useCallback(
    (res: Timed<HostState>) => {
      clock.update(res.data.serverNow, res.sentAt, res.receivedAt);
      setState((prev) => (prev && prev.version > res.data.version ? prev : res.data));
      setOffline(false);
    },
    [clock],
  );

  const refresh = useCallback(async () => {
    if (inFlight.current) {
      again.current = true;
      return;
    }
    inFlight.current = true;
    try {
      apply(await hostState(gameId));
    } catch (err) {
      const code = err instanceof LiveError ? err.code : 'unknown';
      if (code === 'not_found') setError('This game isn’t yours or no longer exists.');
      else setOffline(true);
    } finally {
      inFlight.current = false;
      if (again.current) {
        again.current = false;
        void refresh();
      }
    }
  }, [gameId, apply]);

  const { connected, send } = useLiveChannel(gameId, (event) => {
    if (event === 'ping') void refresh();
  });

  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => void refresh(), state?.phase === 'final' ? 15000 : 1500);
    return () => window.clearInterval(id);
  }, [refresh, state?.phase]);

  const act = useCallback(
    async (fn: () => Promise<Timed<HostState>>) => {
      setBusy(true);
      try {
        apply(await fn());
        send('state');
      } catch (err) {
        setError(hostErrorMessage(err));
        window.setTimeout(() => setError(null), 5000);
      } finally {
        setBusy(false);
      }
    },
    [apply, send],
  );

  const advance = useCallback(() => {
    if (!state || state.phase === 'final') return;
    const version = state.version;
    void act(() => hostAdvance(gameId, version));
  }, [state, act, gameId]);

  // Reveal on its own: time is up, or everyone who is here has answered.
  useEffect(() => {
    // Not while a move is in flight; a failed move is tried again on the next poll.
    if (!state || state.phase !== 'question' || !state.question || busy) return undefined;
    const expected = state.players.filter((p) => p.connected || p.answered).length;
    const allIn = expected > 0 && state.answered >= expected && clock.msUntil(state.question.openAt) <= 0;
    const fire = () => advance();
    if (allIn) {
      const t = window.setTimeout(fire, 900);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(fire, Math.max(0, clock.msUntil(state.question.endsAt) + 600));
    return () => window.clearTimeout(t);
  }, [state, clock, advance, busy]);

  // One cue per phase change (never while muted).
  const lastCue = useRef<string>('');
  useEffect(() => {
    if (!state) return;
    const mark = `${state.phase}:${state.question?.index ?? -1}`;
    if (lastCue.current === '' || lastCue.current === mark) {
      lastCue.current = mark;
      return;
    }
    lastCue.current = mark;
    if (muted) return;
    if (state.phase === 'question') playSfx('ready');
    else if (state.phase === 'reveal') playSfx('complete');
    else if (state.phase === 'final') playSfx('victory');
  }, [state, muted]);

  // Count a finished game once.
  const tracked = useRef(false);
  useEffect(() => {
    if (state?.phase === 'final' && state.version > 1 && !tracked.current) {
      tracked.current = true;
      track({ name: 'classe_live_game_finished', props: { players: state.players.length, questions: state.total } });
    }
  }, [state]);

  // Space / Enter / → move the game on (a clicker or a keyboard at the front of the room).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest('input, textarea, select, [contenteditable="true"]') || t.closest('[aria-modal="true"]'))) return;
      if (!['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) return;
      if ((e.key === ' ' || e.key === 'Enter') && t?.closest('button, a')) return;
      if (!state || busy) return;
      if (state.phase === 'lobby' && state.players.length === 0) return;
      e.preventDefault();
      advance();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state, busy, advance]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else void document.documentElement.requestFullscreen?.().catch(() => undefined);
  };

  const kick = (p: HostPlayer) => {
    if (!window.confirm(`Remove ${p.nickname} from the game?`)) return;
    void act(() => hostKick(gameId, p.id));
  };

  if (!state) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-title text-ink">{error ?? 'Opening the board…'}</p>
        {error && <Button onClick={() => navigate('/teach/live')}>Back to Classe Live</Button>}
      </div>
    );
  }

  const last = state.question ? state.question.index >= state.total - 1 : false;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1400px] flex-col gap-6 px-6 py-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-section text-ink">{state.title}</p>
          <p className="text-body-s text-ink-muted">
            {state.phase === 'lobby'
              ? 'Lobby'
              : state.phase === 'final'
                ? 'Game over'
                : `Question ${(state.question?.index ?? 0) + 1} of ${state.total}`}
            {state.phase !== 'lobby' && state.phase !== 'final' && (
              <>
                {' · '}
                Join at {joinAddress()} with <span className="font-numeral">{formatCode(state.code)}</span>
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {offline && (
            <span className="mr-2 inline-flex items-center gap-1 text-label text-correction-text">
              <WifiOff size={16} aria-hidden="true" /> Reconnecting
            </span>
          )}
          {!connected && !offline && <span className="mr-2 text-caption text-ink-subtle" title="Phones are updating every few seconds instead of instantly">Live link off — phones update every few seconds</span>}
          <IconButton label={muted ? 'Sound on' : 'Sound off'} onClick={() => setMuted((m) => !m)}>
            {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
          </IconButton>
          <IconButton label={fullscreen ? 'Leave full screen' : 'Full screen'} onClick={toggleFullscreen}>
            {fullscreen ? <Minimize size={20} aria-hidden="true" /> : <Maximize size={20} aria-hidden="true" />}
          </IconButton>
          {state.phase !== 'final' && (
            <Button
              variant="quiet"
              size="sm"
              onClick={() => {
                if (window.confirm('End the game now and show the final results?')) void act(() => hostEnd(gameId));
              }}
            >
              <Square size={14} aria-hidden="true" /> End game
            </Button>
          )}
        </div>
      </header>

      {error && (
        <p role="alert" className="rounded-card border border-correction bg-correction-soft px-4 py-2 text-body-s text-correction-text">
          {error}
        </p>
      )}

      {state.phase === 'lobby' && (
        <LobbyView state={state} busy={busy} onStart={advance} onLock={(locked) => void act(() => hostSetLocked(gameId, locked))} onKick={kick} />
      )}
      {state.phase === 'question' && <QuestionView state={state} clock={clock} onReveal={advance} busy={busy} />}
      {state.phase === 'reveal' && <RevealView state={state} onNext={advance} busy={busy} last={last} />}
      {state.phase === 'scores' && <ScoresView state={state} onNext={advance} busy={busy} />}
      {state.phase === 'final' && (
        <FinalView state={state} onReport={() => navigate(`/teach/live/report/${gameId}`)} onHome={() => navigate('/teach/live')} />
      )}
    </div>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-control text-ink-muted hover:bg-track hover:text-ink"
    >
      {children}
    </button>
  );
}
