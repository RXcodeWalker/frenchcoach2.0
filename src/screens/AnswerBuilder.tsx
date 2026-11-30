import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopContextBar } from '../components/TopContextBar';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { PageShell } from '../components/layout/PageShell';
import { useHideDock } from '../components/layout/shellChrome';
import { useBackHandler } from '../lib/useBackHandler';
import { sayIsSupported, stopSpeaking, useFrenchVoice, useOnline } from '../features/answerBuilder/audio';
import {
  DEFAULT_SETUP, createRound, isBuilt, missedSlots, pick, playedSlots, seededRandom, start, type PlayState, type Question, type Setup,
} from '../features/answerBuilder/engine';
import { partsHeard, type PartHeard } from '../features/answerBuilder/heard';
import { PlayView, type Note } from '../features/answerBuilder/PlayView';
import { ResultsView, type Result } from '../features/answerBuilder/ResultsView';
import { SetupView } from '../features/answerBuilder/SetupView';
import {
  getBuilt, getLastSetup, getRecent, noteRecent, recordAnswer, saveLastSetup, suggestedPractice,
} from '../features/answerBuilder/store';

type View = 'setup' | 'play' | 'results';

/**
 * Answer Builder (Design System v2): assemble an exam-quality answer from parts
 * (opinion, reason, example, a second time frame, a linking word), then say it.
 * It teaches the "develop your answer" structure by counting what is in the
 * answer, never by giving a mark. A game for its own sake — hand-written
 * prompts, a rule-based engine, the browser's own voice and (for Say it) its
 * own captions; no AI and no request to any server of ours. It deliberately
 * writes no XP, Session, streak, mastery or evidence
 * (`answerBuilder.isolation.test.ts`) and never touches `AppContext`: the only
 * thing it keeps is its own local record (`features/answerBuilder/store.ts`).
 */
export function AnswerBuilder() {
  const navigate = useNavigate();
  const voice = useFrenchVoice();
  const online = useOnline();
  const sayBrowser = sayIsSupported();
  const sayOff = !sayBrowser ? 'this browser cannot turn speech into text (Chrome and Edge can).' : !online ? 'it needs an internet connection.' : null;

  const [view, setView] = useState<View>('setup');
  const [setup, setSetup] = useState<Setup>(() => getLastSetup() ?? DEFAULT_SETUP);
  const [built, setBuilt] = useState(() => getBuilt());
  const [suggestion, setSuggestion] = useState(() => suggestedPractice());

  const [round, setRound] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [state, setState] = useState<PlayState | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [heard, setHeard] = useState<{ text: string; parts: PartHeard[] } | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [confirmLeave, setConfirmLeave] = useState(false);
  /** The index of the answer last written to the store, so a re-render never counts it twice. */
  const recorded = useRef(-1);

  useHideDock(view === 'play');
  useEffect(() => stopSpeaking, []);

  const refresh = useCallback(() => {
    setBuilt(getBuilt());
    setSuggestion(suggestedPractice());
  }, []);

  /** Every call comes from a tap (Start, Another round, Practise). */
  const begin = useCallback((from: Setup) => {
    const questions = createRound(from, seededRandom(Date.now()), getRecent());
    if (questions.length === 0) return;
    saveLastSetup(from);
    noteRecent(questions.map(q => q.promptId));
    stopSpeaking();
    recorded.current = -1;
    setSetup(from);
    setRound(questions);
    setIndex(0);
    setState(start(questions[0]));
    setNote(null);
    setHeard(null);
    setResults([]);
    setConfirmLeave(false);
    setView('play');
  }, []);

  // The moment an answer is built it is kept (which parts tripped the learner, and the count), so leaving mid-round loses nothing.
  const finishedAnswer = !!state && isBuilt(state);
  useEffect(() => {
    if (!state || !finishedAnswer || recorded.current === index) return;
    recorded.current = index;
    recordAnswer(playedSlots(state.q), missedSlots(state));
    setResults(r => [...r.slice(0, index), { state, heard: null }]);
    refresh();
  }, [finishedAnswer, index, state, refresh]);

  const onPick = (cardId: string) => {
    if (!state) return;
    const r = pick(state, cardId);
    if (r.message) setNote({ ok: r.ok, message: r.message });
    setState(r.state);
  };

  const onHeard = (text: string) => {
    if (!state) return;
    const parts = partsHeard(state, text);
    setHeard({ text, parts });
    setResults(r => r.map((x, i) => (i === index ? { ...x, heard: text === '' ? null : parts } : x)));
  };

  const next = () => {
    stopSpeaking();
    if (index + 1 < round.length) {
      setIndex(index + 1);
      setState(start(round[index + 1]));
      setNote(null);
      setHeard(null);
    } else {
      setView('results');
    }
  };

  const toggleEnglish = () => {
    const changed = { ...setup, english: !setup.english };
    setSetup(changed);
    saveLastSetup(changed);
  };

  const toSetup = () => {
    stopSpeaking();
    setConfirmLeave(false);
    setState(null);
    refresh();
    setView('setup');
  };

  const endRound = () => {
    stopSpeaking();
    setConfirmLeave(false);
    if (results.length === 0) toSetup();
    else setView('results');
  };

  const inRound = view === 'play' && !!state;
  useBackHandler(() => {
    if (!inRound) return false;
    setConfirmLeave(true);
    return true;
  }, inRound);

  if (view === 'play' && state) {
    return (
      <>
        <TopContextBar title="Answer Builder" subtitle="Build it, then say it" showBack backLabel="End round" onBack={() => setConfirmLeave(true)} />
        <PlayView
          state={state}
          index={index}
          total={round.length}
          last={index + 1 === round.length}
          english={setup.english}
          note={note}
          voice={voice}
          sayOff={sayOff}
          heard={heard}
          onPick={onPick}
          onHeard={onHeard}
          onStopSpeaking={stopSpeaking}
          onNext={next}
          onToggleEnglish={toggleEnglish}
          onEnd={() => setConfirmLeave(true)}
        />
        <Modal
          open={confirmLeave}
          onClose={() => setConfirmLeave(false)}
          title="End this round?"
          footer={
            <>
              <Button variant="quiet" onClick={() => setConfirmLeave(false)} data-testid="ab-stay">Keep building</Button>
              <Button variant="danger" onClick={endRound} data-testid="ab-finish">End round</Button>
            </>
          }
        >
          <p className="text-[14px] leading-[1.55] text-ink-muted">
            {results.length === 0
              ? 'You have not finished an answer yet.'
              : `You have built ${results.length} ${results.length === 1 ? 'answer' : 'answers'}. You will see them, and which parts to look at again.`}
          </p>
        </Modal>
      </>
    );
  }

  if (view === 'results') {
    return (
      <>
        <TopContextBar title="Answer Builder" subtitle="Round summary" showBack backLabel="Back to setup" onBack={toSetup} />
        <ResultsView
          results={results}
          canHear={voice === 'ready'}
          onAgain={() => begin(setup)}
          onPractise={practice => begin({ ...setup, practice })}
          onSetup={toSetup}
          onExit={() => navigate('/explore')}
        />
      </>
    );
  }

  return (
    <>
      <TopContextBar title="Answer Builder" subtitle="Develop your answer" showBack backLabel="Back to Explore" onBack={() => navigate('/explore')} />
      <PageShell maxWidth="md" gap={16}>
        <SetupView setup={setup} onChange={setSetup} built={built} suggestion={suggestion} onStart={() => begin(setup)} />
      </PageShell>
    </>
  );
}
