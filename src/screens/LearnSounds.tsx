import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PageShell } from '../components/layout/PageShell';
import { TopContextBar } from '../components/TopContextBar';
import { historyStatuses } from '../domain/pronunciation/lab/labHistory';
import { pairsFor } from '../domain/pronunciation/lab/earTraining';
import { buildTodayPlan, type PlanStep, type PlanStepKind } from '../domain/pronunciation/lab/todayPlan';
import { localDay } from '../domain/pronunciation/lab/trickyWords';
import { SCORED_FAMILIES, type ScoredFamilyId } from '../domain/pronunciation/lab/soundFamilies';
import { SOUND_TIPS } from '../domain/pronunciation/lab/tips';
import type { SoundFamilyId } from '../domain/pronunciation/lab/types';
import type { LabEntry } from '../services/telemetry/telemetryService';
import { EarTraining } from '../features/pronunciation/EarTraining';
import { ChunkedPractice } from '../features/pronunciation/ChunkedPractice';
import { TodayPlan } from '../features/pronunciation/TodayPlan';
import { pickTodaySentence } from '../features/pronunciation/todaySentence';
import { PracticePicker } from '../features/pronunciation/PracticePicker';
import { ShadowAlong } from '../features/pronunciation/ShadowAlong';
import { SoundGuide } from '../features/pronunciation/SoundGuide';
import { SoundsHome } from '../features/pronunciation/SoundsHome';
import { TrickyWords } from '../features/pronunciation/TrickyWords';
import { useLabHistory } from '../features/pronunciation/labStore';
import { MelodyMirror } from '../features/pronunciation/melody/MelodyMirror';
import { MELODY_PICK_INTRO, MELODY_TITLE } from '../features/pronunciation/melody/melodyCopy';
import { resolveFeatureStatus } from '../config/featureFlags';
import { ThenAndNow } from '../features/pronunciation/ThenAndNow';
import { THEN_NOW_SUBTITLE } from '../features/pronunciation/thenNowCopy';
import { useTakeTimeline } from '../features/pronunciation/useTakeTimeline';
import { pairedCount, groupBySentence, pickRevisit } from '../domain/pronunciation/lab/takeTimeline';
import { takeTimelineAvailable } from '../services/takeTimeline/takeStore';

/**
 * The Pronunciation Lab home, `/learn/sounds` (pronunciation-lab plan §3.3).
 * Reached from Learn's topic grid while `pronunciationLab` is live (App.tsx
 * gates the route on the same flag). Lives inside Learn, so it is not a
 * launch-scope change. One view at a time, held here so the top bar's back
 * button steps out of a view before it leaves the Lab.
 *
 * Nothing here writes XP, a Session, mastery, review or Learn evidence; the
 * Lab's own history (`labStore`) is the only thing it stores.
 */

type View =
  | { kind: 'home' }
  | { kind: 'today' }
  | { kind: 'guide'; family: SoundFamilyId }
  | { kind: 'ear'; family: SoundFamilyId | 'all'; back?: View; planStep?: PlanStepKind }
  | { kind: 'tricky'; back?: View }
  | { kind: 'thenNow' }
  | { kind: 'practise'; family: SoundFamilyId | null; mode?: 'say' | 'shadow' }
  | { kind: 'shadow'; sentence: string; back: View; nonce: number }
  | { kind: 'lab'; sentence: string; entry: LabEntry; back: View; nonce: number; planStep?: PlanStepKind }
  | { kind: 'melodyPick' }
  | { kind: 'melody'; sentence: string; nonce: number };

const HOME: View = { kind: 'home' };

function subtitleOf(view: View): string {
  switch (view.kind) {
    case 'home': return 'Listen, say it, compare';
    case 'today': return 'Today’s 5 minutes';
    case 'guide': return SOUND_TIPS[view.family].name;
    case 'ear': return 'Ear training';
    case 'tricky': return 'Tricky words';
    case 'thenNow': return THEN_NOW_SUBTITLE;
    case 'practise': return view.mode === 'shadow' ? 'Shadow a sentence' : 'Practise a sentence';
    case 'shadow': return 'Shadow along';
    case 'lab': return 'Say it again';
    case 'melodyPick':
    case 'melody': return MELODY_TITLE;
  }
}

export function LearnSounds() {
  const navigate = useNavigate();
  const { state } = useApp();
  const history = useLabHistory();
  // Melody Mirror (ADR 0018): a tile only while its flag is live.
  const melodyLive = resolveFeatureStatus('melodyMirror') === 'live';
  const timeline = useTakeTimeline();
  const [view, setView] = useState<View>(HOME);
  /** Remounts the practice flow when the same sentence is picked twice. */
  const nonce = useRef(0);

  const statuses = historyStatuses(history);
  const notebookAnswers = useMemo(() => state.notebook.map((e) => e.answer), [state.notebook]);

  const openLab = (sentence: string, entry: LabEntry, back: View, planStep?: PlanStepKind) =>
    setView({ kind: 'lab', sentence, entry, back, nonce: ++nonce.current, planStep });

  // Today's plan: the steps it was opened with (so a finished tricky step stays on the list), and what is done this sitting.
  const [planSteps, setPlanSteps] = useState<PlanStep[] | null>(null);
  const [planDone, setPlanDone] = useState<ReadonlySet<PlanStepKind>>(() => new Set());
  const markDone = (kind: PlanStepKind) => setPlanDone((prev) => new Set(prev).add(kind));
  const revisit = pickRevisit(timeline.takes, localDay(new Date()));
  const livePlan = buildTodayPlan(history, localDay(new Date()), revisit);
  const shownPlan = planSteps ?? livePlan;
  /** A tricky step whose words are all practised now counts as done, even though it has left the live plan. */
  const doneKinds: ReadonlySet<PlanStepKind> =
    planSteps && !livePlan.some((s) => s.kind === 'tricky') && planSteps.some((s) => s.kind === 'tricky')
      ? new Set([...planDone, 'tricky' as const])
      : planDone;

  const openToday = () => {
    setPlanSteps(buildTodayPlan(history, localDay(new Date()), revisit));
    setPlanDone(new Set());
    setView({ kind: 'today' });
  };
  const startStep = (step: PlanStep) => {
    const today: View = { kind: 'today' };
    if (step.kind === 'tricky') {
      setView({ kind: 'tricky', back: today });
    } else if (step.kind === 'revisit' && step.sentence) {
      openLab(step.sentence, 'lab_home', today, 'revisit');
    } else if (step.kind === 'ear') {
      const family = step.family && pairsFor(step.family).length > 0 ? step.family : 'all';
      setView({ kind: 'ear', family, back: today, planStep: 'ear' });
    } else {
      const sentence = pickTodaySentence(step.family);
      if (sentence) openLab(sentence, 'lab_home', today, 'sentence');
      else setView({ kind: 'practise', family: step.family });
    }
  };

  const handleBack = () => {
    if (view.kind === 'home') navigate('/learn');
    else if (view.kind === 'lab' || view.kind === 'shadow') setView(view.back);
    else if (view.kind === 'tricky' || view.kind === 'ear') setView(view.back ?? HOME);
    else if (view.kind === 'melody') setView({ kind: 'melodyPick' });
    else setView(HOME);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TopContextBar
        title="Pronunciation Lab"
        subtitle={subtitleOf(view)}
        showBack
        backLabel={view.kind === 'home' ? 'Back to Learn' : 'Back'}
        onBack={handleBack}
      />
      <PageShell maxWidth="md">
        {view.kind === 'home' && (
          <SoundsHome
            history={history}
            revisit={revisit}
            onOpenToday={openToday}
            onOpenGuide={(family) => setView({ kind: 'guide', family })}
            onOpenEar={() => setView({ kind: 'ear', family: 'all' })}
            onOpenTricky={() => setView({ kind: 'tricky' })}
            onOpenPractise={() => setView({ kind: 'practise', family: null })}
            onOpenShadow={() => setView({ kind: 'practise', family: null, mode: 'shadow' })}
            thenNow={
              takeTimelineAvailable()
                ? { paired: pairedCount(timeline.takes), kept: groupBySentence(timeline.takes).length, onOpen: () => setView({ kind: 'thenNow' }) }
                : null
            }
            onOpenMelody={melodyLive ? () => setView({ kind: 'melodyPick' }) : undefined}
          />
        )}
        {view.kind === 'thenNow' && <ThenAndNow onSayAgain={(sentence) => openLab(sentence, 'lab_home', view)} />}
        {view.kind === 'today' && <TodayPlan steps={shownPlan} done={doneKinds} onStart={startStep} />}
        {view.kind === 'guide' && (
          <SoundGuide
            family={view.family}
            status={(SCORED_FAMILIES as readonly SoundFamilyId[]).includes(view.family) ? statuses[view.family as ScoredFamilyId] : null}
            onSayWord={(word) => openLab(word, 'sound_guide', view)}
            onEarTraining={() => setView({ kind: 'ear', family: view.family })}
            onSentences={() => setView({ kind: 'practise', family: view.family })}
          />
        )}
        {view.kind === 'ear' && (
          <EarTraining
            key={view.family}
            initialFamily={view.family}
            onRoundComplete={view.planStep ? () => markDone(view.planStep as PlanStepKind) : undefined}
          />
        )}
        {view.kind === 'tricky' && <TrickyWords history={history} onPractiseSentence={() => setView({ kind: 'practise', family: null })} />}
        {view.kind === 'practise' && (
          <PracticePicker
            key={`${view.mode ?? 'say'}-${view.family ?? 'any'}`}
            notebookAnswers={notebookAnswers}
            initialFamily={view.family}
            mode={view.mode}
            onPick={(sentence) =>
              view.mode === 'shadow'
                ? setView({ kind: 'shadow', sentence, back: view, nonce: ++nonce.current })
                : openLab(sentence, 'lab_home', view)
            }
          />
        )}
        {view.kind === 'shadow' && <ShadowAlong key={view.nonce} sentence={view.sentence} onDone={() => setView(view.back)} />}
        {view.kind === 'melodyPick' && (
          // Model answers only: they are recorded, and Melody Mirror never records a sentence on demand.
          <PracticePicker
            notebookAnswers={[]}
            eyebrow="Melody"
            title={MELODY_TITLE}
            intro={MELODY_PICK_INTRO}
            onPick={(sentence) => setView({ kind: 'melody', sentence, nonce: ++nonce.current })}
          />
        )}
        {view.kind === 'melody' && <MelodyMirror key={view.nonce} sentence={view.sentence} />}
        {view.kind === 'lab' && (
          <ChunkedPractice
            key={view.nonce}
            text={view.sentence}
            entry={view.entry}
            onDone={() => {
              if (view.planStep) markDone(view.planStep);
              setView(view.back);
            }}
          />
        )}
      </PageShell>
    </div>
  );
}
