import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Check, Flame, Lock, Unlock, Mic, Minus, Users, X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { enter } from '../../../components/motion/variants';
import { ChoiceTile, choiceTone, formatCode, formatPoints, ordinal, QrCode, TimerBar, type TileState } from '../parts';
import type { ServerClock } from '../clock';
import type { HostPlayer, HostState } from '../types';
import { secondsLabel, useCountdown } from '../useCountdown';

/** The address students type, without the scheme: "frenchcoach.app/live". */
export function joinAddress(): string {
  return `${window.location.host}/live`;
}

export function joinUrl(code: string): string {
  return `${window.location.origin}/live?code=${code}`;
}

// ── Lobby ──────────────────────────────────────────────────────────────────────

export function LobbyView({
  state,
  busy,
  onStart,
  onLock,
  onKick,
}: {
  state: HostState;
  busy: boolean;
  onStart: () => void;
  onLock: (locked: boolean) => void;
  onKick: (p: HostPlayer) => void;
}) {
  const players = state.players;
  return (
    <div className="grid flex-1 grid-cols-1 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section className="flex flex-col items-center justify-center gap-6 rounded-card border border-hairline bg-surface p-8 text-center">
        <div>
          <p className="text-subtitle text-ink-muted">Go to</p>
          <p className="text-h2 text-ink break-all">{joinAddress()}</p>
        </div>
        <div>
          <p className="text-subtitle text-ink-muted">and enter the code</p>
          <p className="font-numeral text-[96px] leading-none tracking-[0.08em] text-ink" aria-label={`Game code ${state.code.split('').join(' ')}`}>
            {formatCode(state.code)}
          </p>
        </div>
        <QrCode text={joinUrl(state.code)} size={240} label={`QR code to join game ${state.code}`} />
        <p className="text-body-base text-ink-muted">or scan with a phone camera</p>
      </section>

      <section className="flex min-h-0 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Users size={28} className="text-ink-muted" aria-hidden="true" />
            <p className="font-numeral text-num-l text-ink" aria-live="polite">
              {players.length} <span className="text-title text-ink-muted">{players.length === 1 ? 'player' : 'players'}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => onLock(!state.locked)}>
              {state.locked ? <Lock size={16} aria-hidden="true" /> : <Unlock size={16} aria-hidden="true" />}
              {state.locked ? 'Locked' : 'Lock joining'}
            </Button>
            <Button size="lg" onClick={onStart} disabled={players.length === 0} loading={busy}>
              Start the game
            </Button>
          </div>
        </div>
        {players.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-card border border-dashed border-hairline-strong p-10 text-center">
            <p className="text-title text-ink">Waiting for players…</p>
            <p className="text-body-base text-ink-muted">Names appear here as students join.</p>
          </div>
        ) : (
          <ul className="flex flex-wrap content-start gap-3" aria-label="Players">
            {players.map((p) => (
              <motion.li key={p.id} variants={enter} initial="hidden" animate="show">
                <button
                  type="button"
                  onClick={() => onKick(p)}
                  title={`Remove ${p.nickname}`}
                  className={`group inline-flex items-center gap-2 rounded-pill border px-4 py-2 text-subtitle transition-colors duration-state ease-smooth hover:border-correction hover:bg-correction-soft ${
                    p.connected ? 'border-hairline-strong bg-surface text-ink' : 'border-hairline bg-surface-recessed text-ink-subtle'
                  }`}
                >
                  {p.nickname}
                  <X size={16} className="text-ink-subtle group-hover:text-correction-text" aria-label={`Remove ${p.nickname}`} />
                </button>
              </motion.li>
            ))}
          </ul>
        )}
        <p className="mt-auto text-body-s text-ink-subtle">
          Click a name to remove it. Tap questions get {state.settings.choiceSeconds} s, say-it questions {state.settings.saySeconds} s.
          {state.settings.names === 'generated' ? ' Everyone gets a fun French name.' : ''}
        </p>
      </section>
    </div>
  );
}

// ── Question ───────────────────────────────────────────────────────────────────

export function QuestionView({ state, clock, onReveal, busy }: { state: HostState; clock: ServerClock; onReveal: () => void; busy: boolean }) {
  const q = state.question!;
  const toOpen = useCountdown(clock, q.openAt);
  const left = useCountdown(clock, q.endsAt);
  const duration = Date.parse(q.endsAt) - Date.parse(q.openAt);
  const open = toOpen <= 0;
  const expected = state.players.filter((p) => p.connected || p.answered).length;

  return (
    <div className="flex flex-1 flex-col gap-8">
      <motion.div key={q.index} variants={enter} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface px-8 py-8 text-center">
        <p className="text-subtitle text-ink-muted">{q.kind === 'say' ? 'Say it in French' : 'Pick the answer'}</p>
        <h1 className="mt-2 text-h1 text-ink break-words lg:text-display">{q.prompt}</h1>
      </motion.div>

      {!open ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3" aria-live="polite">
          <p className="text-title text-ink-muted">Get ready…</p>
          <p className="font-numeral text-[120px] leading-none text-ink">{secondsLabel(toOpen)}</p>
        </div>
      ) : q.kind === 'choice' && q.choices ? (
        <div className="grid flex-1 grid-cols-1 content-start gap-4 md:grid-cols-2">
          {q.choices.map((c, i) => (
            <ChoiceTile key={i} index={i} text={c} size="board" />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <span className="flex h-28 w-28 items-center justify-center rounded-pill bg-action-soft text-action-text">
            <Mic size={56} aria-hidden="true" />
          </span>
          <p className="text-h2 text-ink">Say it on your phone</p>
          <p className="text-subtitle text-ink-muted">Tap the microphone and speak — or type it.</p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {open && <TimerBar fraction={left / duration} tall />}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="font-numeral text-num-xl text-ink" aria-label={`${secondsLabel(left)} seconds left`}>
            {open ? secondsLabel(left) : '–'}
          </p>
          <p className="text-title text-ink" aria-live="polite">
            <span className="font-numeral text-num-l">{state.answered}</span>
            <span className="text-ink-muted"> / {expected} answered</span>
          </p>
          <Button variant="secondary" onClick={onReveal} loading={busy}>
            Show the answer now
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Reveal ─────────────────────────────────────────────────────────────────────

export function RevealView({ state, onNext, busy, last }: { state: HostState; onNext: () => void; busy: boolean; last: boolean }) {
  const q = state.question!;
  const key = state.key;
  const counts = state.counts ?? [];
  const answered = state.answered;
  const correct = state.correct ?? 0;
  const [showSlips, setShowSlips] = useState(false);
  const tileState = (i: number): TileState => (i === key?.answer ? 'right' : 'faded');
  const max = Math.max(1, ...counts);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="rounded-card border border-hairline bg-surface px-8 py-6 text-center">
        <h1 className="text-h2 text-ink break-words lg:text-h1">{q.prompt}</h1>
      </div>

      {q.kind === 'choice' && q.choices ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="grid grid-cols-1 content-start gap-4">
            {q.choices.map((c, i) => (
              <ChoiceTile key={i} index={i} text={c} size="board" state={tileState(i)} />
            ))}
          </div>
          <div className="flex items-end justify-center gap-5 rounded-card border border-hairline bg-surface p-6" aria-label="How the class answered">
            {q.choices.map((_, i) => (
              <div key={i} className="flex h-[280px] w-16 flex-col items-center justify-end gap-2">
                <span className="font-numeral text-num-m text-ink">{counts[i] ?? 0}</span>
                <motion.div
                  className={`w-full rounded-t-control ${choiceTone(i).bar}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${((counts[i] ?? 0) / max) * 200}px` }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
                <span className="flex items-center gap-1 text-section text-ink">
                  {String.fromCharCode(65 + i)}
                  {i === key?.answer && <Check size={18} className="text-progress-text" aria-label="right answer" />}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-card border-2 border-progress bg-progress-soft px-8 py-8 text-center">
          <p className="text-subtitle text-progress-text">The answer</p>
          <p className="text-h1 text-ink break-words">{key?.accept?.[0]}</p>
          {key?.accept && key.accept.length > 1 && (
            <p className="text-body-l text-ink-muted">Also right: {key.accept.slice(1, 4).join(' · ')}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-title text-ink">
          <span className="font-numeral text-num-l">{correct}</span>
          <span className="text-ink-muted"> of {answered} got it right</span>
        </p>
        <div className="flex items-center gap-3">
          {q.kind === 'say' && (state.commonSlips?.length ?? 0) > 0 && (
            <Button variant="secondary" onClick={() => setShowSlips((s) => !s)} aria-expanded={showSlips}>
              {showSlips ? 'Hide common slips' : 'Show common slips'}
            </Button>
          )}
          <Button size="lg" onClick={onNext} loading={busy}>
            {last ? 'Final results' : 'Leaderboard'}
          </Button>
        </div>
      </div>
      {key?.note && <p className="text-subtitle text-ink-muted">{key.note}</p>}
      {showSlips && state.commonSlips && (
        <ul className="flex flex-wrap gap-3" aria-label="Common slips">
          {state.commonSlips.map((s) => (
            <li key={s.text} className="rounded-pill border border-correction bg-correction-soft px-4 py-2 text-subtitle text-ink">
              “{s.text}” <span className="font-numeral text-ink-muted">× {s.count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Leaderboard ────────────────────────────────────────────────────────────────

function Movement({ p }: { p: HostPlayer }) {
  if (p.prevRank === null || p.prevRank === p.rank) return <Minus size={20} className="text-ink-subtle" aria-label="Same place" />;
  return p.prevRank > p.rank ? (
    <span className="inline-flex items-center text-progress-text" aria-label={`Up ${p.prevRank - p.rank}`}>
      <ArrowUp size={20} aria-hidden="true" />
      <span className="font-numeral text-label">{p.prevRank - p.rank}</span>
    </span>
  ) : (
    <span className="inline-flex items-center text-ink-subtle" aria-label={`Down ${p.rank - p.prevRank}`}>
      <ArrowDown size={20} aria-hidden="true" />
    </span>
  );
}

export function ScoresView({ state, onNext, busy }: { state: HostState; onNext: () => void; busy: boolean }) {
  const top = state.players.slice(0, 5);
  const climbers = state.players.filter((p) => p.prevRank !== null && p.prevRank - p.rank >= 3).slice(0, 3);
  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h1 text-ink">Leaderboard</h1>
        <Button size="lg" onClick={onNext} loading={busy}>
          Next question
        </Button>
      </div>
      <ol className="flex flex-col gap-3">
        {top.map((p, i) => (
          <motion.li
            key={p.id}
            variants={enter}
            initial="hidden"
            animate="show"
            transition={{ delay: i * 0.06 }}
            className={`flex items-center gap-5 rounded-card border px-6 py-4 ${i === 0 ? 'border-reward bg-reward-soft' : 'border-hairline bg-surface'}`}
          >
            <span className="w-14 font-numeral text-num-m text-ink-muted">{ordinal(p.rank)}</span>
            <span className="min-w-0 flex-1 truncate text-h2 text-ink">{p.nickname}</span>
            {p.streak >= 3 && (
              <span className="inline-flex items-center gap-1 text-title text-streak-text" aria-label={`${p.streak} in a row`}>
                <Flame size={24} aria-hidden="true" /> {p.streak}
              </span>
            )}
            {p.gained > 0 && <span className="font-numeral text-title text-progress-text">+{formatPoints(p.gained)}</span>}
            <span className="w-36 text-right font-numeral text-num-m text-ink">{formatPoints(p.score)}</span>
            <span className="w-10">
              <Movement p={p} />
            </span>
          </motion.li>
        ))}
      </ol>
      {climbers.length > 0 && (
        <p className="text-subtitle text-ink-muted">
          Climbing fast: {climbers.map((p) => `${p.nickname} (up ${p.prevRank! - p.rank})`).join(', ')}
        </p>
      )}
    </div>
  );
}

// ── Final ──────────────────────────────────────────────────────────────────────

export function FinalView({ state, onReport, onHome }: { state: HostState; onReport: () => void; onHome: () => void }) {
  const players = state.players;
  const podium = [players[1], players[0], players[2]];
  const heights = ['h-40', 'h-56', 'h-28'];
  const rest = players.slice(3, 10);
  return (
    <div className="flex flex-1 flex-col items-center gap-8">
      <h1 className="text-h1 text-ink">Bravo, tout le monde !</h1>
      {players.length === 0 ? (
        <p className="text-title text-ink-muted">Nobody played this time.</p>
      ) : (
        <div className="flex w-full max-w-[820px] items-end justify-center gap-4" aria-label="Podium">
          {podium.map((p, i) =>
            p ? (
              <motion.div
                key={p.id}
                className="flex flex-1 flex-col items-center gap-3"
                variants={enter}
                initial="hidden"
                animate="show"
                transition={{ delay: [0.5, 1.1, 0][i] }}
              >
                <p className="max-w-full truncate text-h2 text-ink">{p.nickname}</p>
                <p className="font-numeral text-title text-ink-muted">{formatPoints(p.score)}</p>
                <div
                  className={`flex w-full items-start justify-center rounded-t-card pt-4 ${heights[i]} ${
                    p.rank === 1 ? 'bg-reward-soft border-2 border-reward' : 'border border-hairline-strong bg-surface'
                  }`}
                >
                  <span className={`font-numeral text-num-xl ${p.rank === 1 ? 'text-reward-text' : 'text-ink-muted'}`}>{p.rank}</span>
                </div>
              </motion.div>
            ) : (
              <div key={`empty-${i}`} className="flex-1" />
            ),
          )}
        </div>
      )}
      {rest.length > 0 && (
        <ol className="w-full max-w-[620px] divide-y divide-hairline rounded-card border border-hairline bg-surface">
          {rest.map((p) => (
            <li key={p.id} className="flex items-center gap-4 px-5 py-3">
              <span className="w-12 font-numeral text-section text-ink-muted">{ordinal(p.rank)}</span>
              <span className="min-w-0 flex-1 truncate text-subtitle text-ink">{p.nickname}</span>
              <span className="font-numeral text-subtitle text-ink">{formatPoints(p.score)}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="lg" onClick={onReport}>
          See the class report
        </Button>
        <Button size="lg" variant="secondary" onClick={onHome}>
          Back to Classe Live
        </Button>
      </div>
    </div>
  );
}
