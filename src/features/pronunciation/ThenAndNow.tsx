import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../../components/ui/Button';
import { PlayButton } from '../../components/ui/PlayButton';
import { SpeakingConsentGate } from '../../components/SpeakingConsentGate';
import { fadeUp, stagger } from '../../components/motion/variants';
import { localDay } from '../../domain/pronunciation/lab/days';
import {
  dayDiff,
  groupBySentence,
  pickPair,
  revisitState,
  type SentenceTimeline,
  type TakeMeta,
} from '../../domain/pronunciation/lab/takeTimeline';
import {
  acknowledgeEviction,
  deleteAllTakes,
  deleteSentenceTakes,
  getTakeAudio,
  takeTimelineAvailable,
} from '../../services/takeTimeline/takeStore';
import { track } from '../../services/telemetry/telemetryService';
import { playClip, stopClip } from './audio/clipPlayer';
import {
  DELETE_ALL,
  DELETE_CONFIRM,
  DELETE_SENTENCE,
  DEVICE_NOTE,
  DUE_NOTE,
  EMPTY_NOTE,
  EVICTED_NOTE,
  PLAY_BOTH,
  SAY_AGAIN,
  SIGNED_OUT_NOTE,
  THEN_NOW_INTRO,
  THEN_NOW_TITLE,
  WAITING_FOR_SECOND,
  gapLabel,
  playLabel,
  takeDayLabel,
} from './thenNowCopy';
import { useTakeTimeline } from './useTakeTimeline';

/**
 * "You, then and now" (docs/plans/then-and-now-takes.md): the learner's own kept
 * takes of the same sentence, the first ever next to the latest, each one a ▶.
 * Feedback only — no count, colour or "better": two recordings and the learner's
 * ear (ADR 0010, ADR 0005). Everything is read from this device
 * (`takeStore`); nothing is requested, sent or scored. The body sits behind the
 * speaking consent gate, so an account still waiting for guardian consent sees the
 * notice, not its recordings.
 */

interface Props {
  /** "Say it again": opens the Lab on that sentence. */
  onSayAgain: (sentence: string) => void;
}

/** Plays one kept take through the local player. Resolves when it has finished (or could not play). */
async function playTake(take: TakeMeta): Promise<void> {
  const blob = await getTakeAudio(take.id);
  if (blob) await playClip(blob);
}

function TakeRow({ take, today }: { take: TakeMeta; today: string }) {
  const when = takeDayLabel(take.day, today);
  return (
    <li className="flex items-center justify-between gap-3">
      <span className="text-body-s text-ink-muted">{when}</span>
      <PlayButton label={playLabel(take.day, today)} play={() => playTake(take)} />
    </li>
  );
}

function SentenceCard({
  line,
  today,
  sentencesKept,
  onSayAgain,
}: {
  line: SentenceTimeline;
  today: string;
  sentencesKept: number;
  onSayAgain: (sentence: string) => void;
}) {
  const pair = pickPair(line);
  const { due } = revisitState(line, today);
  const [confirming, setConfirming] = useState(false);
  const reported = useRef(false);

  /** One retention signal per sentence per visit: they listened to a then-and-now pair. */
  const reportPlayed = () => {
    if (!pair || reported.current) return;
    reported.current = true;
    track({ name: 'then_now_played', props: { gap_days: dayDiff(pair.first.day, pair.latest.day), source: 'lab_home', sentences_kept: sentencesKept } });
  };

  const playOne = async (take: TakeMeta) => {
    reportPlayed();
    await playTake(take);
  };

  const playBoth = async () => {
    if (!pair) return;
    reportPlayed();
    stopClip();
    await playTake(pair.first);
    await playTake(pair.latest);
  };

  return (
    <motion.li variants={fadeUp} className="flex flex-col gap-4 rounded-card border border-hairline bg-surface p-5" data-testid="then-now-sentence">
      <p className="text-[18px] leading-relaxed text-ink" lang="fr">{line.text}</p>

      {pair ? (
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))]">
            <div className="flex flex-col gap-2 rounded-control bg-surface-recessed p-3">
              <span className="text-eyebrow uppercase text-ink-subtle">Then</span>
              <span className="text-body-s text-ink">{takeDayLabel(pair.first.day, today)}</span>
              <PlayButton label={playLabel(pair.first.day, today)} play={() => playOne(pair.first)} testId="then-play" />
            </div>
            <div className="flex flex-col gap-2 rounded-control bg-surface-recessed p-3">
              <span className="text-eyebrow uppercase text-ink-subtle">Now</span>
              <span className="text-body-s text-ink">{takeDayLabel(pair.latest.day, today)}</span>
              <PlayButton label={playLabel(pair.latest.day, today)} play={() => playOne(pair.latest)} testId="now-play" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PlayButton label={PLAY_BOTH} variant="primary" play={playBoth} testId="then-now-both" />
            <span className="text-caption text-ink-muted">{gapLabel(pair.first.day, pair.latest.day)}</span>
          </div>
        </div>
      ) : (
        <p className="text-body-s text-ink-muted">{WAITING_FOR_SECOND(takeDayLabel(line.takes[0].day, today))}</p>
      )}

      {line.takes.length > 2 && (
        <details className="text-body-s text-ink">
          <summary className="cursor-pointer text-ink-muted">All {line.takes.length} takes</summary>
          <ul className="mt-2 flex flex-col gap-2">
            {line.takes.map((take) => (
              <TakeRow key={take.id} take={take} today={today} />
            ))}
          </ul>
        </details>
      )}

      {!pair && line.takes.length === 1 && (
        <ul>
          <TakeRow take={line.takes[0]} today={today} />
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={due ? 'primary' : 'secondary'} onClick={() => onSayAgain(line.text)}>
          {SAY_AGAIN}
        </Button>
        {due && <span className="text-caption text-ink-muted">{DUE_NOTE}</span>}
        <span className="flex-1" />
        {confirming ? (
          <span className="flex items-center gap-2">
            <span className="text-caption text-ink-muted">{DELETE_CONFIRM}</span>
            <Button size="sm" variant="quiet" onClick={() => void deleteSentenceTakes(line.sentenceKey)}>Yes, delete</Button>
            <Button size="sm" variant="quiet" onClick={() => setConfirming(false)}>Keep</Button>
          </span>
        ) : (
          <Button size="sm" variant="quiet" onClick={() => setConfirming(true)}>{DELETE_SENTENCE}</Button>
        )}
      </div>
    </motion.li>
  );
}

export function ThenAndNow({ onSayAgain }: Props) {
  const timeline = useTakeTimeline();
  const [confirmAll, setConfirmAll] = useState(false);
  const today = localDay(new Date());
  const lines = groupBySentence(timeline.takes);

  if (!takeTimelineAvailable()) {
    return (
      <div className="flex flex-col gap-2" data-testid="then-now">
        <h1 className="text-h1 text-ink">{THEN_NOW_TITLE}</h1>
        <p className="text-body-s text-ink-muted">{SIGNED_OUT_NOTE}</p>
      </div>
    );
  }

  return (
    <SpeakingConsentGate>
      <motion.div className="flex flex-col gap-6" variants={stagger} initial="hidden" animate="show" data-testid="then-now">
        <motion.div variants={fadeUp} className="flex flex-col gap-2">
          <h1 className="text-h1 text-ink">{THEN_NOW_TITLE}</h1>
          <p className="text-body-l text-ink-muted">{THEN_NOW_INTRO}</p>
          <p className="text-caption text-ink-muted" data-testid="then-now-device-note">{DEVICE_NOTE}</p>
        </motion.div>

        {timeline.evicted && (
          <motion.div variants={fadeUp} className="flex flex-col gap-2 rounded-card border border-hairline bg-reward-soft p-4" role="status" data-testid="then-now-evicted">
            <p className="text-body-s text-reward-text">{EVICTED_NOTE}</p>
            <Button size="sm" variant="quiet" className="self-start" onClick={acknowledgeEviction}>OK</Button>
          </motion.div>
        )}

        {timeline.ready && lines.length === 0 && !timeline.evicted && (
          <motion.p variants={fadeUp} className="text-body-s text-ink-muted" data-testid="then-now-empty">{EMPTY_NOTE}</motion.p>
        )}

        {lines.length > 0 && (
          <ul className="flex flex-col gap-4" aria-label="Your sentences">
            {lines.map((line) => (
              <SentenceCard key={line.sentenceKey} line={line} today={today} sentencesKept={lines.length} onSayAgain={onSayAgain} />
            ))}
          </ul>
        )}

        {lines.length > 0 && (
          <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-2">
            {confirmAll ? (
              <>
                <span className="text-caption text-ink-muted">{DELETE_CONFIRM}</span>
                <Button size="sm" variant="quiet" onClick={() => { setConfirmAll(false); void deleteAllTakes(); }}>Yes, delete all</Button>
                <Button size="sm" variant="quiet" onClick={() => setConfirmAll(false)}>Keep</Button>
              </>
            ) : (
              <Button size="sm" variant="quiet" onClick={() => setConfirmAll(true)}>{DELETE_ALL}</Button>
            )}
          </motion.div>
        )}
      </motion.div>
    </SpeakingConsentGate>
  );
}
