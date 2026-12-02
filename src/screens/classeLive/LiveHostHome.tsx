import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, ClipboardList, Copy, Mic, Pencil, Play, Plus, QrCode, Smartphone, Trash2, Trophy } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { InlineAlert } from '../../components/auth/InlineAlert';
import {
  deleteDeck,
  deleteGame,
  hostErrorMessage,
  listDecks,
  myGames,
} from '../../services/classeLive/liveApi';
import { GameSetup, type DeckToPlay } from '../../features/classeLive/host/GameSetup';
import { STARTER_DECKS, type StarterDeck } from '../../features/classeLive/starterDecks';
import type { LiveQuestion, MyGame, SavedDeck } from '../../features/classeLive/types';

const EYEBROW = 'text-eyebrow uppercase text-ink-subtle';

function mixLabel(questions: readonly LiveQuestion[]): string {
  const say = questions.filter((q) => q.kind === 'say').length;
  const tap = questions.length - say;
  const parts = [`${questions.length} questions`];
  if (tap && say) parts.push(`${tap} tap · ${say} say`);
  else if (say) parts.push('all say-it');
  else parts.push('all tap');
  return parts.join(' · ');
}

function when(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** `/teach/live` — pick a deck (ready-made or your own), set it up, open the lobby. */
export function LiveHostHome() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'topics' | 'grammar' | 'mine'>('topics');
  const [decks, setDecks] = useState<SavedDeck[] | null>(null);
  const [games, setGames] = useState<MyGame[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<DeckToPlay | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [d, g] = await Promise.all([listDecks(), myGames()]);
      setDecks(d);
      setGames(g);
    } catch (err) {
      setDecks((d) => d ?? []);
      setGames((g) => g ?? []);
      setError(hostErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const starters = useMemo(() => STARTER_DECKS.filter((d) => d.group === (tab === 'grammar' ? 'grammar' : 'topics')), [tab]);
  const open = (games ?? []).filter((g) => g.phase !== 'final');
  const past = (games ?? []).filter((g) => g.phase === 'final');

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <div>
          <p className={EYEBROW}>Free · live in class</p>
          <h1 className="text-h2 text-ink mt-1">Classe Live</h1>
          <p className="text-body-base text-ink-muted mt-2 max-w-[680px]">
            A quiz game for the whole class. Put the board on the projector, students join on their phones with a code, and
            they answer by tapping — or by saying the French out loud. Scores and a leaderboard update live.
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { icon: QrCode, title: 'Open the lobby', text: 'Pick a deck. The board shows a code and a QR code.' },
            { icon: Smartphone, title: 'Students join', text: 'No account, no app: they scan or type the code and a name.' },
            { icon: Mic, title: 'Tap or speak', text: 'Fast answers score more. You get a report of every answer.' },
          ].map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex gap-3 rounded-card border border-hairline bg-surface p-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-action-soft text-action-text">
                <Icon size={18} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-label text-ink">{i + 1}. {title}</span>
                <span className="block text-body-s text-ink-muted">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {error && <InlineAlert>{error}</InlineAlert>}

      {open.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-title text-ink">Games still open</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {open.map((g) => (
              <div key={g.gameId} className="flex items-center justify-between gap-3 rounded-card border border-action bg-action-soft p-4">
                <div className="min-w-0">
                  <p className="truncate text-section text-ink">{g.title}</p>
                  <p className="text-body-s text-ink-muted">
                    Code <span className="font-numeral">{g.code}</span> · {g.players} {g.players === 1 ? 'player' : 'players'} · {g.phase === 'lobby' ? 'in the lobby' : 'playing'}
                  </p>
                </div>
                <Button size="sm" onClick={() => navigate(`/teach/live/game/${g.gameId}`)}>Open board</Button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-title text-ink">Start a game</h2>
          <div className="w-full sm:w-[420px]">
            <Segmented
              label="Decks"
              value={tab}
              onChange={setTab}
              options={[
                { id: 'topics', label: 'Topics' },
                { id: 'grammar', label: 'Grammar · say it' },
                { id: 'mine', label: 'My decks' },
              ]}
            />
          </div>
        </div>

        {tab !== 'mine' ? (
          <>
            <p className="text-body-s text-ink-muted">
              {tab === 'topics'
                ? 'Vocabulary for each IGCSE topic: tap the meaning both ways, plus a few to say aloud.'
                : 'English sentences to say in French — the speaking half of the game. Each answer comes with the rule.'}
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {starters.map((d) => (
                <StarterCard key={d.id} deck={d} onPlay={() => setPlaying({ title: d.title, questions: d.questions, source: 'starter' })} onCopy={() => navigate(`/teach/live/deck/new?copy=${d.id}`)} />
              ))}
            </div>
          </>
        ) : (
          <MyDecks
            decks={decks}
            onPlay={(d) => setPlaying({ title: d.title, questions: d.questions, source: 'deck' })}
            onDeleted={(id) => setDecks((all) => (all ?? []).filter((d) => d.id !== id))}
            onError={setError}
          />
        )}
      </section>

      {past.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-title text-ink">Past games</h2>
          <ul className="divide-y divide-hairline rounded-card border border-hairline bg-surface">
            {past.map((g) => (
              <li key={g.gameId} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-base text-ink">{g.title}</p>
                  <p className="text-caption text-ink-subtle">
                    {when(g.createdAt)} · {g.players} {g.players === 1 ? 'player' : 'players'} · {g.total} questions
                  </p>
                </div>
                <Link to={`/teach/live/report/${g.gameId}`} className="inline-flex items-center gap-1.5 text-label text-action-text hover:underline">
                  <BarChart3 size={16} aria-hidden="true" /> Report
                </Link>
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-control text-ink-subtle hover:bg-track hover:text-correction-text"
                  aria-label={`Delete ${g.title} and its report`}
                  onClick={async () => {
                    if (!window.confirm('Delete this game and its report? This cannot be undone.')) return;
                    try {
                      await deleteGame(g.gameId);
                      setGames((all) => (all ?? []).filter((x) => x.gameId !== g.gameId));
                    } catch (err) {
                      setError(hostErrorMessage(err));
                    }
                  }}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <GameSetup deck={playing} onClose={() => setPlaying(null)} />
    </div>
  );
}

function StarterCard({ deck, onPlay, onCopy }: { deck: StarterDeck; onPlay: () => void; onCopy: () => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-card border border-hairline bg-surface p-4">
      <div className="flex-1">
        <p className="text-subtitle text-ink">{deck.title}</p>
        <p className="mt-1 text-body-s text-ink-muted">{deck.blurb}</p>
        <p className="mt-2 text-caption text-ink-subtle">{mixLabel(deck.questions)}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={onPlay}>
          <Play size={16} aria-hidden="true" /> Play
        </Button>
        <Button size="sm" variant="quiet" onClick={onCopy}>
          <Copy size={16} aria-hidden="true" /> Copy and edit
        </Button>
      </div>
    </div>
  );
}

function MyDecks({
  decks,
  onPlay,
  onDeleted,
  onError,
}: {
  decks: SavedDeck[] | null;
  onPlay: (d: SavedDeck) => void;
  onDeleted: (id: string) => void;
  onError: (message: string) => void;
}) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => navigate('/teach/live/deck/new?from=list')}>
          <ClipboardList size={16} aria-hidden="true" /> Paste a word list
        </Button>
        <Button variant="secondary" onClick={() => navigate('/teach/live/deck/new')}>
          <Plus size={16} aria-hidden="true" /> Write questions
        </Button>
      </div>
      {decks === null ? (
        <p className="text-body-s text-ink-muted">Loading…</p>
      ) : decks.length === 0 ? (
        <div className="rounded-card border border-dashed border-hairline-strong p-6 text-center">
          <Trophy className="mx-auto text-ink-subtle" size={28} aria-hidden="true" />
          <p className="mt-2 text-body-base text-ink">No decks of your own yet.</p>
          <p className="text-body-s text-ink-muted">Paste this week’s vocabulary list and it becomes a game in seconds.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((d) => (
            <div key={d.id} className="flex flex-col gap-3 rounded-card border border-hairline bg-surface p-4">
              <div className="flex-1">
                <p className="text-subtitle text-ink break-words">{d.title}</p>
                <p className="mt-2 text-caption text-ink-subtle">{mixLabel(d.questions)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => onPlay(d)}>
                  <Play size={16} aria-hidden="true" /> Play
                </Button>
                <Button size="sm" variant="quiet" onClick={() => navigate(`/teach/live/deck/${d.id}`)}>
                  <Pencil size={16} aria-hidden="true" /> Edit
                </Button>
                <button
                  type="button"
                  className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-control text-ink-subtle hover:bg-track hover:text-correction-text"
                  aria-label={`Delete ${d.title}`}
                  onClick={async () => {
                    if (!window.confirm(`Delete “${d.title}”?`)) return;
                    try {
                      await deleteDeck(d.id);
                      onDeleted(d.id);
                    } catch (err) {
                      onError(hostErrorMessage(err));
                    }
                  }}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
