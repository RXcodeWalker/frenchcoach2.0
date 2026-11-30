import { useRef } from 'react';
import { PlayButton } from '../../components/ui/PlayButton';
import { localDay } from '../../domain/pronunciation/lab/days';
import { dayDiff, groupBySentence, sentenceKey } from '../../domain/pronunciation/lab/takeTimeline';
import { getTakeAudio } from '../../services/takeTimeline/takeStore';
import { track } from '../../services/telemetry/telemetryService';
import { playClip, stopClip } from './audio/clipPlayer';
import { DEVICE_NOTE, gapLabel, playLabel } from './thenNowCopy';
import { useTakeTimeline } from './useTakeTimeline';

/**
 * Under a monthly-check sentence's result: "You, 14 September" next to today's
 * take, when this device kept an earlier one of the same sentence — the moment
 * the progress is easiest to hear. Renders nothing for a first check, a guest,
 * or when the browser has cleared the earlier take. Words only about the two
 * recordings, never a verdict (docs/plans/then-and-now-takes.md).
 */
export function EarlierTakeLine({ sentence, nowBlob }: { sentence: string; nowBlob: Blob | null }) {
  const timeline = useTakeTimeline();
  const reported = useRef(false);
  const today = localDay(new Date());
  const line = groupBySentence(timeline.takes).find((g) => g.sentenceKey === sentenceKey(sentence));
  const earlier = line?.takes.find((t) => t.day !== today);
  if (!line || !earlier) return null;
  const label = playLabel(earlier.day, today);

  const play = async () => {
    if (!reported.current) {
      reported.current = true;
      track({ name: 'then_now_played', props: { gap_days: dayDiff(earlier.day, today), source: 'monthly_check', sentences_kept: groupBySentence(timeline.takes).length } });
    }
    stopClip();
    const then = await getTakeAudio(earlier.id);
    if (then) await playClip(then);
    if (nowBlob) await playClip(nowBlob);
  };

  return (
    <div className="flex flex-col gap-1.5 rounded-control bg-surface-recessed p-3" data-testid="earlier-take">
      <div className="flex flex-wrap items-center gap-3">
        <PlayButton label={nowBlob ? `${label}, then today` : label} play={play} testId="earlier-take-play" />
        <span className="text-caption text-ink-muted">{gapLabel(earlier.day, today)}</span>
      </div>
      <p className="text-caption text-ink-muted">{DEVICE_NOTE}</p>
    </div>
  );
}
