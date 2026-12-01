import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopContextBar } from '../components/TopContextBar';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useHideDock } from '../components/layout/shellChrome';
import { useBackHandler } from '../lib/useBackHandler';
import { useFrenchVoice, useSpeaker } from '../features/gameKit/audio';
import { useRoundClock } from '../features/gameKit/useRoundClock';
import type { Best } from '../features/gameKit/store';
import {
  answer, attemptRuleId, canPlay, createGame, next, outcomeOf, seededRandom, settleSetup, slipIdOf, summarise, takeHint, tick, poolSize,
  type Context, type GameState, type Rng, type Setup,
} from '../features/genderDetective/engine';
import { crackedRuleIds } from '../features/genderDetective/progress';
import { bestKey, store } from '../features/genderDetective/store';
import { GuideView } from '../features/genderDetective/GuideView';
import { PlayView } from '../features/genderDetective/PlayView';
import { ResultsView } from '../features/genderDetective/ResultsView';
import { SetupView } from '../features/genderDetective/SetupView';

type View = 'setup' | 'guide' | 'play' | 'results';

const DEFAULT_SETUP: Setup = { mode: 'call', level: 'A2', pace: 'steady', focus: 'any', ruleId: null };

const contextNow = (): Context => ({ slips: store.getSlipIds(), recent: store.getRecentIds() });

/**
 * Gender Detective (Design System v2): noun-ending rules as a detective game.
 * Call a word's gender, spot the word that breaks its ending's rule, or learn
 * the twin words. A game for its own sake — hand-written words, deterministic
 * marking, no AI, no request to any server. It deliberately writes no XP,
 * Session, streak, mastery or evidence (`genderDetective.isolation.test.ts`)
 * and never touches `AppContext`: the only thing it keeps is its own local
 * record (`features/genderDetective/store.ts`).
 */
export function GenderDetective() {
  const navigate = useNavigate();
  const voice = useFrenchVoice();
  const speaker = useSpeaker();
  const canHear = voice === 'ready';

  const [view, setView] = useState<View>('setup');
  const [ctx, setCtx] = useState<Context>(() => contextNow());
  const [trails, setTrails] = useState(() => store.getTrails());
  const [setup, setSetup] = useState<Setup>(() => settleSetup(store.getLast() ?? DEFAULT_SETUP, ctx));
  const [best, setBest] = useState<Best | null>(() => store.getBest(bestKey(setup)));
  const [game, setGame] = useState<GameState | null>(null);
  const [newBest, setNewBest] = useState(false);
  const [newlyCracked, setNewlyCracked] = useState<string[]>([]);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const recorded = useRef(0);
  const crackedBefore = useRef<string[]>([]);
  const rng = useRef<Rng>(seededRandom(Date.now()));

  useHideDock(view === 'play');

  const refresh = useCallback(() => {
    const fresh = contextNow();
    setCtx(fresh);
    setTrails(store.getTrails());
    return fresh;
  }, []);

  const changeSetup = (nextSetup: Setup) => {
    setSetup(nextSetup);
    setBest(store.getBest(bestKey(nextSetup)));
  };

  /** Every call comes from a tap (Start, Play again, Drill). */
  const begin = useCallback(
    (from: Setup) => {
      const fresh = contextNow();
      const settled = settleSetup(from, fresh);
      if (!canPlay(settled, fresh)) return;
      rng.current = seededRandom(Date.now());
      store.saveLast(settled);
      crackedBefore.current = crackedRuleIds(store.getTrails());
      recorded.current = 0;
      setNewBest(false);
      setNewlyCracked([]);
      setConfirmLeave(false);
      setCtx(fresh);
      setSetup(settled);
      setBest(store.getBest(bestKey(settled)));
      setGame(createGame(settled, fresh, rng.current));
      setView('play');
    },
    [],
  );

  const drillRule = (ruleId: string) => begin({ ...setup, mode: 'call', pace: 'steady', focus: 'rule', ruleId });

  // Each answer feeds the case file the moment it is checked, so leaving mid-round loses nothing.
  useEffect(() => {
    if (!game) return;
    for (let i = recorded.current; i < game.attempts.length; i++) {
      const a = game.attempts[i];
      store.recordOutcome(slipIdOf(a.question), outcomeOf(a));
      store.recordTrail(attemptRuleId(a.question), a.correct && !a.hinted);
    }
    recorded.current = game.attempts.length;
  }, [game]);

  useRoundClock(view === 'play' && game?.setup.pace === 'blitz' && game.phase === 'answering', ms => setGame(g => (g ? tick(g, ms) : g)));

  // The round is over: keep the best, then show the results.
  const finished = view === 'play' && game?.phase === 'over';
  useEffect(() => {
    if (!finished || !game) return;
    speaker.stop();
    const s = summarise(game);
    const result: Best = { score: s.score, stars: s.stars, accuracy: Math.round(s.accuracy * 100) };
    // A drill (one rule, exceptions only, my case file) is easier or harder than a mixed round: it keeps no best.
    const keepsBest = game.setup.focus === 'any' && s.answered > 0;
    setNewBest(keepsBest ? store.recordBest(bestKey(game.setup), result) : false);
    setBest(store.getBest(bestKey(game.setup)));
    store.noteRecent(game.questions.map(q => slipIdOf(q)));
    const after = crackedRuleIds(store.getTrails());
    setNewlyCracked(after.filter(id => !crackedBefore.current.includes(id)));
    refresh();
    setView('results');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const inRound = view === 'play' && !!game && game.phase !== 'over';
  useBackHandler(() => {
    if (inRound) {
      setConfirmLeave(true);
      return true;
    }
    if (view === 'guide') {
      setView('setup');
      return true;
    }
    return false;
  }, inRound || view === 'guide');

  const leave = () => {
    speaker.stop();
    navigate('/explore');
  };

  const toSetup = () => {
    speaker.stop();
    setConfirmLeave(false);
    setGame(null);
    const fresh = refresh();
    changeSetup(settleSetup(setup, fresh));
    setView('setup');
  };

  const openGuide = () => {
    refresh();
    setView('guide');
  };

  const summary = useMemo(() => (game && view === 'results' ? summarise(game) : null), [game, view]);
  const cracked = useMemo(() => crackedRuleIds(trails).length, [trails]);

  if (view === 'play' && game) {
    return (
      <>
        <TopContextBar title="Gender Detective" subtitle="Find the clue" showBack backLabel="Leave round" onBack={() => setConfirmLeave(true)} />
        <PlayView
          game={game}
          canHear={canHear}
          onPick={choice => setGame(g => (g ? answer(g, choice, rng.current) : g))}
          onHint={() => setGame(g => (g ? takeHint(g) : g))}
          onNext={() => setGame(g => (g ? next(g, rng.current) : g))}
        />
        <Modal
          open={confirmLeave}
          onClose={() => setConfirmLeave(false)}
          title="Leave this round?"
          footer={
            <>
              <Button variant="quiet" onClick={() => setConfirmLeave(false)} data-testid="gender-stay">Keep playing</Button>
              <Button variant="danger" onClick={toSetup} data-testid="gender-leave">Leave round</Button>
            </>
          }
        >
          <p className="text-[14px] leading-[1.55] text-ink-muted">Words you've already answered are kept in your case file. The score for this round won't be saved.</p>
        </Modal>
      </>
    );
  }

  if (view === 'results' && game && summary) {
    const slipPool = poolSize({ ...game.setup, focus: 'slips', ruleId: null }, ctx);
    return (
      <>
        <TopContextBar title="Gender Detective" subtitle="Case notes" showBack backLabel="Back to setup" onBack={toSetup} />
        <ResultsView
          summary={summary}
          blitz={game.setup.pace === 'blitz'}
          best={best}
          newBest={newBest}
          newlyCracked={newlyCracked}
          slipCount={slipPool}
          canHear={canHear}
          onAgain={() => begin(game.setup)}
          onDrillSlips={() => begin({ ...game.setup, focus: 'slips', ruleId: null })}
          onDrillRule={drillRule}
          onGuide={openGuide}
          onSetup={toSetup}
          onExit={leave}
        />
      </>
    );
  }

  if (view === 'guide') {
    return (
      <>
        <TopContextBar title="Gender Detective" subtitle="Field guide" showBack backLabel="Back to setup" onBack={() => setView('setup')} />
        <GuideView trails={trails} ctx={ctx} canHear={canHear} onDrill={drillRule} />
      </>
    );
  }

  return (
    <>
      <TopContextBar title="Gender Detective" subtitle="Un or une?" showBack backLabel="Back to Explore" onBack={leave} />
      <SetupView setup={setup} onChange={changeSetup} best={best} ctx={ctx} cracked={cracked} onStart={() => begin(setup)} onGuide={openGuide} />
    </>
  );
}
