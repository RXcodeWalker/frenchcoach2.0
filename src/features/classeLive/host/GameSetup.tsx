import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Segmented } from '../../../components/ui/Segmented';
import { InlineAlert } from '../../../components/auth/InlineAlert';
import { createGame, hostErrorMessage } from '../../../services/classeLive/liveApi';
import { track } from '../../../services/telemetry/telemetryService';
import { cleanQuestion, deckProblems } from '../validate';
import { pickQuestions } from '../wordList';
import type { LiveQuestion } from '../types';
import { CHOICE_SECONDS, COUNTS, loadPrefs, SAY_SECONDS, savePrefs, type HostPrefs } from './hostPrefs';

export interface DeckToPlay {
  title: string;
  questions: LiveQuestion[];
  source: 'starter' | 'deck' | 'replay';
}

/** Timers, length and names, then the game is created and the board opens. */
export function GameSetup({ deck, onClose }: { deck: DeckToPlay | null; onClose: () => void }) {
  const navigate = useNavigate();
  const [prefs, setPrefs] = useState<HostPrefs>(loadPrefs);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!deck) return null;

  const total = deck.questions.length;
  const hasChoice = deck.questions.some((q) => q.kind === 'choice');
  const hasSay = deck.questions.some((q) => q.kind === 'say');
  const countOptions = COUNTS.filter((n) => n < total);
  const count = prefs.count !== null && prefs.count < total ? prefs.count : null;
  const playing = count ?? total;
  const set = (patch: Partial<HostPrefs>) => setPrefs((p) => ({ ...p, ...patch }));

  const start = async () => {
    setBusy(true);
    setError(null);
    const questions = pickQuestions(deck.questions, count, prefs.shuffle).map(cleanQuestion);
    if (deckProblems(questions).length > 0) {
      setError('One of the questions isn’t complete. Open the deck and check it.');
      setBusy(false);
      return;
    }
    try {
      savePrefs(prefs);
      const { gameId } = await createGame(deck.title, questions, {
        choiceSeconds: prefs.choiceSeconds,
        saySeconds: prefs.saySeconds,
        names: prefs.names,
      });
      track({ name: 'classe_live_game_created', props: { source: deck.source, questions: questions.length } });
      navigate(`/teach/live/game/${gameId}`);
    } catch (err) {
      setError(hostErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={deck.title}
      footer={
        <div className="flex w-full items-center justify-end gap-3">
          <Button variant="quiet" onClick={onClose}>Cancel</Button>
          <Button onClick={() => void start()} loading={busy}>Open the lobby</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-label text-ink">Questions</p>
          <Segmented
            label="How many questions"
            value={count === null ? 'all' : String(count)}
            onChange={(v) => set({ count: v === 'all' ? null : Number(v) })}
            options={[
              ...countOptions.map((n) => ({ id: String(n), label: String(n) })),
              { id: 'all', label: `All ${total}` },
            ]}
          />
          <label className="flex items-center gap-2 text-body-s text-ink-muted">
            <input type="checkbox" checked={prefs.shuffle} onChange={(e) => set({ shuffle: e.target.checked })} className="h-4 w-4 accent-[var(--action)]" />
            Shuffle the questions
          </label>
        </div>
        {hasChoice && (
          <div className="flex flex-col gap-2">
            <p className="text-label text-ink">Time for a tap question</p>
            <Segmented
              label="Seconds for a tap question"
              value={String(prefs.choiceSeconds)}
              onChange={(v) => set({ choiceSeconds: Number(v) })}
              options={CHOICE_SECONDS.map((n) => ({ id: String(n), label: `${n}s` }))}
            />
          </div>
        )}
        {hasSay && (
          <div className="flex flex-col gap-2">
            <p className="text-label text-ink">Time for a say-it question</p>
            <Segmented
              label="Seconds for a say-it question"
              value={String(prefs.saySeconds)}
              onChange={(v) => set({ saySeconds: Number(v) })}
              options={SAY_SECONDS.map((n) => ({ id: String(n), label: `${n}s` }))}
            />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <p className="text-label text-ink">Player names</p>
          <Segmented
            label="Player names"
            value={prefs.names}
            height={60}
            onChange={(v) => set({ names: v })}
            options={[
              { id: 'free', label: 'Students type a name', note: 'Best for the report' },
              { id: 'generated', label: 'Fun French names', note: 'Nothing silly on the board' },
            ]}
          />
        </div>
        <p className="text-body-s text-ink-muted">
          {playing} {playing === 1 ? 'question' : 'questions'}. Students join on their phones with the code — no account needed.
        </p>
        {error && <InlineAlert>{error}</InlineAlert>}
      </div>
    </Modal>
  );
}
