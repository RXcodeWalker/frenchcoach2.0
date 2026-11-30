import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopContextBar } from '../components/TopContextBar';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Tabs } from '../components/ui/Tabs';
import { PageShell } from '../components/layout/PageShell';
import { useHideDock } from '../components/layout/shellChrome';
import { useBackHandler } from '../lib/useBackHandler';
import { findVerb } from '../data/verbs';
import { formsFor } from '../domain/conjugation/conjugate';
import { sayIsSupported, useFrenchVoice, useOnline, useSpeaker, type Speed } from '../features/verbGym/audio';
import {
  buildPairs, canStart, MIN_SLIPS, pickQuestion, questionKey, seededRandom, slipId, spokenText, type Capabilities, type Pair, type Setup,
} from '../features/verbGym/drill';
import { FORM_ORDER, formsForLevel } from '../features/verbGym/forms';
import {
  advance, answerChoice, answerSpoken, answerTyped, creditOf, currentAnswer, recordPlay, skip, startRun, summarise, takeHint,
  type Run, type Summary,
} from '../features/verbGym/game';
import { GuideView } from '../features/verbGym/GuideView';
import { PlayView } from '../features/verbGym/PlayView';
import { ResultsView } from '../features/verbGym/ResultsView';
import { SetupView } from '../features/verbGym/SetupView';
import { TablesView } from '../features/verbGym/TablesView';
import {
  getBest, getLastSetup, getRecent, getSlipIds, getTallies, noteRecent, recordAttempt, recordRun, recordTally, saveLastSetup, type Best,
} from '../features/verbGym/store';

type View = 'home' | 'play' | 'results';
type Tab = 'drill' | 'tables' | 'guide';

const DEFAULT_SETUP: Setup = { mode: 'type', level: 'A2', forms: formsForLevel('A2'), pool: 'all', focus: 'any' };

/** A remembered setup that can no longer be played falls back to something that can. */
function settle(setup: Setup, slips: ReadonlySet<string>, sayOk: boolean, voiceNone: boolean): Setup {
  let next = setup;
  if (next.focus === 'slips' && buildPairs(next, slips).length < MIN_SLIPS) next = { ...next, focus: 'any' };
  if ((next.mode === 'say' && !sayOk) || (next.mode === 'hear' && voiceNone)) next = { ...next, mode: 'type' };
  if (next.forms.length === 0) next = { ...next, forms: formsForLevel(next.level) };
  return next;
}

/**
 * Verb Gym (Design System v2): a conjugation engine with infinite drills. Type
 * a form, say it, or hear it and pick it. A game for its own sake — a rule-based
 * engine written for this app, a deterministic marker, the browser's own voice
 * and (for Say) its own captions; no AI and no request to any server of ours.
 * It deliberately writes no XP, Session, streak, mastery or evidence
 * (`verbGym.isolation.test.ts`) and never touches `AppContext`: the only thing
 * it keeps is its own local record (`features/verbGym/store.ts`).
 */
export function VerbGym() {
  const navigate = useNavigate();
  const voice = useFrenchVoice();
  const online = useOnline();
  const speaker = useSpeaker();

  const sayBrowser = sayIsSupported();
  const sayOk = sayBrowser && online;
  const sayWhy = !sayBrowser ? 'this browser cannot turn speech into text (Chrome and Edge can).' : 'it needs an internet connection.';
  const caps: Capabilities = useMemo(() => ({ say: sayOk, hear: voice === 'ready' }), [sayOk, voice]);

  const [view, setView] = useState<View>('home');
  const [tab, setTab] = useState<Tab>('drill');
  const [slipIds, setSlipIds] = useState<Set<string>>(() => getSlipIds());
  const [setup, setSetup] = useState<Setup>(() => settle(getLastSetup() ?? DEFAULT_SETUP, getSlipIds(), sayOk, false));
  const [best, setBest] = useState<Best | null>(() => getBest(setup.mode));
  const [run, setRun] = useState<Run | null>(null);
  const [outcome, setOutcome] = useState<{ summary: Summary; newStreak: boolean; newCorrect: boolean } | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);

  const randomRef = useRef(seededRandom(1));
  const pairsRef = useRef<Pair[]>([]);
  const recorded = useRef(0);

  useHideDock(view === 'play');

  // The device may only find out it has no French voice, or no network, after the screen opened.
  useEffect(() => {
    setSetup(s => settle(s, slipIds, sayOk, voice === 'none'));
    // slipIds changes when a run ends; settle then too
  }, [sayOk, voice, slipIds]);

  const changeSetup = (next: Setup) => {
    setSetup(next);
    setBest(getBest(next.mode));
  };

  const nextQuestion = useCallback(
    (current: Setup) =>
      pickQuestion(current, pairsRef.current, { slips: getSlipIds(), recent: getRecent(), caps }, randomRef.current),
    [caps],
  );

  /** Every call comes from a tap (Start, Keep going, Drill). */
  const begin = useCallback(
    (from: Setup) => {
      const slips = getSlipIds();
      const pairs = buildPairs(from, slips);
      if (!canStart(from, pairs)) return;
      pairsRef.current = pairs;
      randomRef.current = seededRandom(Date.now());
      const first = pickQuestion(from, pairs, { slips, recent: getRecent(), caps }, randomRef.current);
      if (!first) return;
      saveLastSetup(from);
      recorded.current = 0;
      speaker.stop();
      setConfirmEnd(false);
      setOutcome(null);
      setRun(startRun(from, first));
      setView('play');
    },
    [caps, speaker],
  );

  // Each answer feeds My slips and the per-tense tallies the moment it is in, so leaving mid-run loses nothing.
  useEffect(() => {
    if (!run) return;
    for (let i = recorded.current; i < run.attempts.length; i++) {
      const a = run.attempts[i];
      recordAttempt(slipId(a.q.inf, a.q.form), a.outcome === 'correct' && !a.hinted);
      recordTally(a.q.form, creditOf(a.outcome));
      noteRecent(questionKey(a.q));
    }
    recorded.current = run.attempts.length;
  }, [run]);

  const finish = useCallback(() => {
    speaker.stop();
    setConfirmEnd(false);
    if (!run || run.attempts.length === 0) {
      setRun(null);
      setView('home');
      return;
    }
    const summary = summarise(run);
    const kept = recordRun(run.setup.mode, {
      correct: summary.right, accuracy: summary.accuracy, stars: summary.stars, streak: summary.bestStreak, counts: summary.counts,
    });
    setOutcome({ summary, ...kept });
    setBest(getBest(run.setup.mode));
    setSlipIds(getSlipIds());
    setView('results');
  }, [run, speaker]);

  const listen = useCallback(
    (speed: Speed) => {
      setRun(r => (r ? recordPlay(r) : r));
      if (run) void speaker.speak(spokenText(currentAnswer(run)), speed);
    },
    [run, speaker],
  );

  const next = () => {
    if (!run) return;
    speaker.stop();
    const q = nextQuestion(run.setup);
    if (!q) return finish();
    setRun(advance(run, q));
  };

  const inRun = view === 'play' && !!run;
  useBackHandler(() => {
    if (!inRun) return false;
    setConfirmEnd(true);
    return true;
  }, inRun);

  const toHome = () => {
    speaker.stop();
    setConfirmEnd(false);
    setRun(null);
    setOutcome(null);
    const fresh = getSlipIds();
    setSlipIds(fresh);
    changeSetup(settle(setup, fresh, sayOk, voice === 'none'));
    setView('home');
  };

  const drillVerb = (inf: string) => {
    const verb = findVerb(inf);
    if (!verb) return;
    const available = new Set(formsFor(verb));
    changeSetup({ ...setup, only: inf, focus: 'any', forms: FORM_ORDER.filter(f => f !== 'passe-simple' && available.has(f)) });
    setTab('drill');
  };

  if (view === 'play' && run) {
    return (
      <>
        <TopContextBar title="Verb Gym" subtitle="Drill, then drill again" showBack backLabel="End run" onBack={() => setConfirmEnd(true)} />
        <PlayView
          run={run}
          speaker={speaker}
          onTyped={text => setRun(r => (r ? answerTyped(r, text) : r))}
          onSpoken={text => {
            speaker.stop();
            setRun(r => (r ? answerSpoken(r, text) : r));
          }}
          onChoice={id => {
            speaker.stop();
            setRun(r => (r ? answerChoice(r, id) : r));
          }}
          onSkip={() => {
            speaker.stop();
            setRun(r => (r ? skip(r) : r));
          }}
          onHint={() => setRun(r => (r ? takeHint(r) : r))}
          onListen={listen}
          onNext={next}
          onFallbackToType={() => setRun(r => (r ? { ...r, current: { ...r.current, mode: 'type' } } : r))}
          onEnd={() => setConfirmEnd(true)}
        />
        <Modal
          open={confirmEnd}
          onClose={() => setConfirmEnd(false)}
          title="End this run?"
          footer={
            <>
              <Button variant="quiet" onClick={() => setConfirmEnd(false)} data-testid="verbgym-stay">Keep going</Button>
              <Button variant="danger" onClick={finish} data-testid="verbgym-finish">End run</Button>
            </>
          }
        >
          <p className="text-[14px] leading-[1.55] text-ink-muted">
            {run.attempts.length === 0
              ? 'You have not answered anything yet.'
              : `You have answered ${run.attempts.length}. You will see how each tense went, and what to practise again.`}
          </p>
        </Modal>
      </>
    );
  }

  if (view === 'results' && outcome) {
    return (
      <>
        <TopContextBar title="Verb Gym" subtitle="Run summary" showBack backLabel="Back to setup" onBack={toHome} />
        <ResultsView
          summary={outcome.summary}
          best={best}
          newStreak={outcome.newStreak}
          newCorrect={outcome.newCorrect}
          canHear={voice === 'ready'}
          onAgain={() => begin(run?.setup ?? setup)}
          onDrill={() => begin({ ...(run?.setup ?? setup), focus: 'slips', only: undefined })}
          onSetup={toHome}
          onExit={() => navigate('/explore')}
        />
      </>
    );
  }

  return (
    <>
      <TopContextBar title="Verb Gym" subtitle="Conjugate, say, hear" showBack backLabel="Back to Explore" onBack={() => navigate('/explore')} />
      <PageShell maxWidth="md" gap={16}>
        <Tabs
          tabs={[
            { id: 'drill', label: 'Drill' },
            { id: 'tables', label: 'Verb tables' },
            { id: 'guide', label: 'Tense guide' },
          ]}
          value={tab}
          onChange={id => setTab(id as Tab)}
        />
        {tab === 'drill' && (
          <SetupView
            setup={setup}
            onChange={changeSetup}
            best={best}
            slipIds={slipIds}
            tallies={getTallies()}
            sayOk={sayOk}
            sayWhy={sayWhy}
            voice={voice}
            onStart={() => begin(setup)}
          />
        )}
        {tab === 'tables' && <TablesView speaker={speaker} voiceOk={voice === 'ready'} onDrillVerb={drillVerb} />}
        {tab === 'guide' && <GuideView speaker={speaker} voiceOk={voice === 'ready'} />}
      </PageShell>
    </>
  );
}

