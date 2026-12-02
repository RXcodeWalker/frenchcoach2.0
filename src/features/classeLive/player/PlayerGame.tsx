import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Keyboard, LogOut, Mic, MicOff, RotateCcw, Send, Square, Trophy, WifiOff } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { enter } from '../../../components/motion/variants';
import { useScreenWakeLock } from '../../../lib/useScreenWakeLock';
import {
  leaveGame,
  LiveError,
  playerState,
  submitAnswer,
  type Seat,
} from '../../../services/classeLive/liveApi';
import { useLiveChannel } from '../../../services/classeLive/useLiveChannel';
import { ServerClock } from '../clock';
import { ChoiceTile, formatPoints, ordinal, TimerBar, type TileState } from '../parts';
import type { PlayerState, PublicQuestion } from '../types';
import { secondsLabel, useCountdown } from '../useCountdown';
import { speechSupported, useSpeech } from '../useSpeech';

interface Props {
  seat: Seat;
  /** The seat no longer works (kicked, game gone): back to the join form with this message. */
  onLost: (message: string) => void;
  onLeave: () => void;
}

type Sent = { index: number; choice?: number; said?: string };

/**
 * One phone in a running game. The state comes from the database (`live_player_state`): fetched
 * on every Realtime nudge, at each deadline, and on a poll that runs faster when the socket is
 * down. The phone never decides a mark — it only shows what the server says.
 */
export function PlayerGame({ seat, onLost, onLeave }: Props) {
  const clock = useMemo(() => new ServerClock(), []);
  const [state, setState] = useState<PlayerState | null>(null);
  const [offline, setOffline] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const again = useRef(false);

  useScreenWakeLock(true);

  const refresh = useCallback(async () => {
    if (inFlight.current) {
      again.current = true;
      return;
    }
    inFlight.current = true;
    try {
      const { data, sentAt, receivedAt } = await playerState(seat);
      clock.update(data.serverNow, sentAt, receivedAt);
      setState(data);
      setOffline(false);
    } catch (err) {
      const code = err instanceof LiveError ? err.code : 'unknown';
      if (code === 'kicked') onLost('The host removed you from that game.');
      else if (code === 'not_found') onLost('That game has ended.');
      else setOffline(true);
    } finally {
      inFlight.current = false;
      if (again.current) {
        again.current = false;
        void refresh();
      }
    }
  }, [seat, clock, onLost]);

  const { connected, send } = useLiveChannel(seat.gameId, () => void refresh());

  // Poll: a safety net with the socket up, the main path without it.
  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => void refresh(), connected ? 8000 : 2500);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh, connected]);

  // Tell the board someone arrived (it refreshes its player list).
  useEffect(() => {
    if (connected) send('ping');
  }, [connected, send]);

  // Fetch again right after the answers open and close, in case a nudge is missed.
  const q = state?.question ?? null;
  useEffect(() => {
    if (!q || state?.phase !== 'question') return undefined;
    const timers = [clock.msUntil(q.openAt) + 150, clock.msUntil(q.endsAt) + 2200]
      .filter((ms) => ms > 0)
      .map((ms) => window.setTimeout(() => void refresh(), ms));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [q, state?.phase, clock, refresh]);

  // A new question clears the last one's local answer.
  useEffect(() => {
    if (q && sent && sent.index !== q.index) setSent(null);
    setSendError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q?.index]);

  const answer = async (payload: { choice: number } | { said: string[]; spoken: boolean }) => {
    if (!q) return;
    const local: Sent = 'choice' in payload ? { index: q.index, choice: payload.choice } : { index: q.index, said: payload.said[0] };
    setSent(local);
    setSendError(null);
    try {
      await submitAnswer(seat, q.index, payload);
      send('ping');
      void refresh();
    } catch (err) {
      const code = err instanceof LiveError ? err.code : 'unknown';
      if (code === 'already') {
        void refresh();
        return;
      }
      setSent(null);
      setSendError(
        code === 'closed'
          ? 'Too late — time was up.'
          : code === 'network'
            ? 'Not sent: no connection. Try again.'
            : 'Not sent. Try again.',
      );
      if (code === 'closed') void refresh();
    }
  };

  if (!state) {
    return (
      <Shell seat={seat} offline={offline}>
        <Centered>
          <p className="text-body-l text-ink-muted">{offline ? 'Connecting to the game…' : 'Joining…'}</p>
        </Centered>
      </Shell>
    );
  }

  const myAnswer = state.myAnswer ?? (sent && q && sent.index === q.index ? { choice: sent.choice ?? null, said: sent.said ?? null, spoken: false, correct: null, points: null, bonus: null } : null);

  return (
    <Shell seat={seat} offline={offline} score={state.me.score} streak={state.me.streak}>
      {state.phase === 'lobby' && (
        <Centered key="lobby">
          <p className="text-eyebrow uppercase text-ink-subtle">{state.title}</p>
          <h1 className="text-h2 text-ink">You’re in, {state.me.nickname}!</h1>
          <p className="text-body-l text-ink-muted">Look at the board. The game starts when your teacher is ready.</p>
          <p className="text-body-s text-ink-subtle">{state.me.players} {state.me.players === 1 ? 'player' : 'players'} so far</p>
        </Centered>
      )}

      {state.phase === 'question' && q && (
        <QuestionView
          key={`q${q.index}`}
          q={q}
          total={state.total}
          clock={clock}
          answered={myAnswer}
          sendError={sendError}
          onAnswer={answer}
        />
      )}

      {(state.phase === 'reveal' || state.phase === 'scores') && q && (
        <RevealView key={`r${q.index}-${state.phase}`} state={state} />
      )}

      {state.phase === 'final' && <FinalView state={state} onLeave={onLeave} />}

      {state.phase !== 'final' && (
        <div className="mt-auto flex justify-center pt-8">
          <button
            type="button"
            className="inline-flex items-center gap-2 text-label text-ink-subtle hover:text-ink"
            onClick={() => {
              if (window.confirm('Leave this game? Your score stays on the board.')) {
                void leaveGame(seat).catch(() => undefined);
                onLeave();
              }
            }}
          >
            <LogOut size={14} aria-hidden="true" /> Leave game
          </button>
        </div>
      )}
    </Shell>
  );
}

function Shell({ seat, offline, score, streak, children }: { seat: Seat; offline: boolean; score?: number; streak?: number; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col px-4 pb-6">
      <header className="sticky top-0 z-10 -mx-4 flex h-14 items-center justify-between gap-3 border-b border-hairline bg-bg px-4">
        <span className="truncate text-label text-ink">{seat.nickname}</span>
        <span className="flex items-center gap-3">
          {offline && (
            <span className="inline-flex items-center gap-1 text-caption text-correction-text">
              <WifiOff size={14} aria-hidden="true" /> Reconnecting
            </span>
          )}
          {streak !== undefined && streak >= 2 && (
            <span className="inline-flex items-center gap-1 text-label text-streak-text" aria-label={`${streak} in a row`}>
              <Flame size={16} aria-hidden="true" /> {streak}
            </span>
          )}
          {score !== undefined && <span className="font-numeral text-section text-ink">{formatPoints(score)}</span>}
        </span>
      </header>
      <div className="flex flex-1 flex-col pt-6">{children}</div>
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <motion.div variants={enter} initial="hidden" animate="show" className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      {children}
    </motion.div>
  );
}

interface QuestionViewProps {
  q: PublicQuestion;
  total: number;
  clock: ServerClock;
  answered: { choice: number | null; said: string | null } | null;
  sendError: string | null;
  onAnswer: (payload: { choice: number } | { said: string[]; spoken: boolean }) => void;
}

function QuestionView({ q, total, clock, answered, sendError, onAnswer }: QuestionViewProps) {
  const toOpen = useCountdown(clock, q.openAt);
  const left = useCountdown(clock, q.endsAt);
  const duration = Date.parse(q.endsAt) - Date.parse(q.openAt);
  const open = toOpen <= 0;
  const over = left <= 0;

  return (
    <motion.div variants={enter} initial="hidden" animate="show" className="flex flex-1 flex-col gap-5">
      <div className="flex items-center justify-between text-label text-ink-muted">
        <span>
          Question {q.index + 1} of {total}
        </span>
        {open && !over && <span className="font-numeral text-section text-ink" aria-live="off">{secondsLabel(left)}s</span>}
      </div>
      {open && <TimerBar fraction={left / duration} />}
      <div className="rounded-card border border-hairline bg-surface px-4 py-4">
        <p className="text-eyebrow uppercase text-ink-subtle">{q.kind === 'say' ? 'Say it in French' : 'Tap the answer'}</p>
        <p className="mt-1 text-title text-ink break-words">{q.prompt}</p>
      </div>

      {!open ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center" aria-live="polite">
          <p className="text-body-l text-ink-muted">Get ready…</p>
          <p className="font-numeral text-num-xl text-ink">{secondsLabel(toOpen)}</p>
        </div>
      ) : answered ? (
        <LockedIn answered={answered} q={q} />
      ) : over ? (
        <div className="flex flex-1 items-center justify-center text-center">
          <p className="text-title text-ink-muted">Time’s up!</p>
        </div>
      ) : q.kind === 'choice' && q.choices ? (
        <div className="grid grid-cols-1 gap-3">
          {q.choices.map((choice, i) => (
            <ChoiceTile key={i} index={i} text={choice} onPick={() => onAnswer({ choice: i })} />
          ))}
        </div>
      ) : (
        <SayAnswer onSend={(said, spoken) => onAnswer({ said, spoken })} />
      )}

      {sendError && <p role="alert" className="text-center text-body-s text-correction-text">{sendError}</p>}
    </motion.div>
  );
}

function LockedIn({ answered, q }: { answered: { choice: number | null; said: string | null }; q: PublicQuestion }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center" aria-live="polite">
      <p className="text-title text-ink">Answer locked in</p>
      {q.kind === 'choice' && answered.choice !== null && q.choices ? (
        <div className="w-full">
          <ChoiceTile index={answered.choice} text={q.choices[answered.choice]} state="picked" />
        </div>
      ) : (
        answered.said && <p className="rounded-card border border-hairline bg-surface px-4 py-3 text-subtitle text-ink break-words">“{answered.said}”</p>
      )}
      <p className="text-body-s text-ink-muted">Wait for the others — the answer is shown on the board.</p>
    </div>
  );
}

/** Speak (or type) the French, see what was heard, then send. */
function SayAnswer({ onSend }: { onSend: (said: string[], spoken: boolean) => void }) {
  const canSpeak = speechSupported();
  const [typing, setTyping] = useState(!canSpeak);
  const [typed, setTyped] = useState('');
  const speech = useSpeech();
  const heard = speech.alternatives[0] ?? '';

  if (typing) {
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (typed.trim()) onSend([typed.trim()], false);
        }}
      >
        <label className="flex flex-col gap-2">
          <span className="text-label text-ink">Type the French</span>
          <input
            className="h-14 w-full rounded-control border border-hairline-strong bg-surface px-4 text-subtitle text-ink focus:border-action focus:outline-none"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            autoCapitalize="off"
            lang="fr"
            maxLength={200}
          />
        </label>
        <Button type="submit" size="lg" disabled={!typed.trim()}>
          <Send size={18} aria-hidden="true" /> Send
        </Button>
        {canSpeak && (
          <Button variant="quiet" onClick={() => setTyping(false)}>
            <Mic size={16} aria-hidden="true" /> Speak instead
          </Button>
        )}
        {!canSpeak && <p className="text-caption text-ink-subtle">This browser can’t listen, so type your answer. Accents are optional.</p>}
      </form>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      {heard ? (
        <>
          <p className="text-label text-ink-muted">We heard</p>
          <p className="w-full rounded-card border border-hairline bg-surface px-4 py-3 text-center text-title text-ink break-words">“{heard}”</p>
          <div className="grid w-full grid-cols-2 gap-3">
            <Button variant="secondary" size="lg" onClick={() => speech.start()}>
              <RotateCcw size={18} aria-hidden="true" /> Again
            </Button>
            <Button size="lg" onClick={() => onSend(speech.alternatives, true)}>
              <Send size={18} aria-hidden="true" /> Send
            </Button>
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => (speech.listening ? speech.stop() : speech.start())}
            aria-pressed={speech.listening}
            aria-label={speech.listening ? 'Stop listening' : 'Tap and speak'}
            className={`mt-2 flex h-36 w-36 items-center justify-center rounded-pill border-4 transition-[background-color,border-color,transform] duration-state ease-smooth active:scale-[.97] ${
              speech.listening ? 'border-correction bg-correction-soft text-correction-text' : 'border-action bg-action text-action-ink'
            }`}
          >
            {speech.listening ? <Square size={44} aria-hidden="true" /> : <Mic size={52} aria-hidden="true" />}
          </button>
          <p className="min-h-[3rem] text-center text-body-l text-ink-muted" aria-live="polite">
            {speech.listening ? speech.interim || 'Listening… say it in French.' : 'Tap the microphone and say it.'}
          </p>
          {speech.problem && (
            <p role="alert" className="flex items-center gap-2 text-center text-body-s text-correction-text">
              <MicOff size={16} aria-hidden="true" />
              {speech.problem === 'denied'
                ? 'The microphone is blocked. Allow it in the browser, or type instead.'
                : speech.problem === 'no-speech'
                  ? 'We didn’t hear anything. Tap and try again.'
                  : 'Listening didn’t work. Try again or type instead.'}
            </p>
          )}
        </>
      )}
      <Button variant="quiet" onClick={() => { speech.reset(); setTyping(true); }}>
        <Keyboard size={16} aria-hidden="true" /> Type instead
      </Button>
    </div>
  );
}

function RevealView({ state }: { state: PlayerState }) {
  const q = state.question!;
  const a = state.myAnswer;
  const key = state.key;
  const right = a?.correct === true;
  const gained = right ? (a?.points ?? 0) + (a?.bonus ?? 0) : 0;
  const answerText = q.kind === 'choice' ? (key?.answer !== null && key?.answer !== undefined && q.choices ? q.choices[key.answer] : '') : key?.accept?.[0] ?? '';
  const tileState = (i: number): TileState => (i === key?.answer ? 'right' : i === a?.choice ? 'wrong' : 'faded');

  if (state.phase === 'scores') {
    return (
      <Centered>
        <p className="text-eyebrow uppercase text-ink-subtle">After question {q.index + 1}</p>
        <p className="font-numeral text-num-xl text-ink">{ordinal(state.me.rank)}</p>
        <p className="text-body-l text-ink-muted">
          of {state.me.players} · {formatPoints(state.me.score)} points
        </p>
        {state.me.ahead ? (
          <p className="text-body-base text-ink">
            {formatPoints(state.me.ahead.gap)} behind {state.me.ahead.nickname}
          </p>
        ) : (
          <p className="inline-flex items-center gap-2 text-body-base text-reward-text">
            <Trophy size={18} aria-hidden="true" /> In the lead
          </p>
        )}
      </Centered>
    );
  }

  return (
    <motion.div variants={enter} initial="hidden" animate="show" className="flex flex-1 flex-col gap-5">
      <div className={`rounded-card border-2 px-4 py-5 text-center ${right ? 'border-progress bg-progress-soft' : 'border-correction bg-correction-soft'}`}>
        <p className={`text-h2 ${right ? 'text-progress-text' : 'text-correction-text'}`}>{right ? 'Correct!' : a ? 'Not this time' : 'No answer'}</p>
        {right && (
          <p className="mt-1 font-numeral text-num-m text-ink">
            +{formatPoints(gained)}
          </p>
        )}
        {right && (a?.bonus ?? 0) > 0 && (
          <p className="mt-1 inline-flex items-center gap-1 text-label text-streak-text">
            <Flame size={16} aria-hidden="true" /> Streak bonus +{a?.bonus}
          </p>
        )}
      </div>
      {q.kind === 'choice' && q.choices ? (
        <div className="grid grid-cols-1 gap-3">
          {q.choices.map((choice, i) => (
            <ChoiceTile key={i} index={i} text={choice} state={tileState(i)} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {a?.said && !right && <p className="text-body-s text-ink-muted">You said “{a.said}”</p>}
          <p className="text-label text-ink-muted">The answer</p>
          <p className="rounded-card border border-hairline bg-surface px-4 py-3 text-title text-ink break-words">{answerText}</p>
        </div>
      )}
      {key?.note && <p className="text-body-s text-ink-muted">{key.note}</p>}
    </motion.div>
  );
}

function FinalView({ state, onLeave }: { state: PlayerState; onLeave: () => void }) {
  const podium = state.podium ?? [];
  return (
    <Centered>
      <p className="text-eyebrow uppercase text-ink-subtle">{state.title} · Final</p>
      <p className="font-numeral text-num-xl text-ink">{ordinal(state.me.rank)}</p>
      <p className="text-body-l text-ink-muted">
        of {state.me.players} · {formatPoints(state.me.score)} points
      </p>
      {podium.length > 0 && (
        <ol className="mt-4 w-full max-w-[320px] divide-y divide-hairline rounded-card border border-hairline bg-surface text-left">
          {podium.map((p) => (
            <li key={`${p.rank}-${p.nickname}`} className="flex items-center gap-3 px-4 py-3">
              <span className="w-8 font-numeral text-section text-ink-muted">{ordinal(p.rank)}</span>
              <span className="min-w-0 flex-1 truncate text-body-base text-ink">{p.nickname}</span>
              <span className="font-numeral text-body-base text-ink">{formatPoints(p.score)}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-6">
        <Button variant="secondary" onClick={onLeave}>
          Join another game
        </Button>
      </div>
    </Centered>
  );
}
