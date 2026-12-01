import { useEffect, useState } from 'react';
import { AudioTooShortError } from '../../../domain/pronunciation/audioNormalizer';
import type { MelodyView } from '../../../domain/pronunciation/melody/types';
import { track } from '../../../services/telemetry/telemetryService';
import { Button } from '../../../components/ui/Button';
import { takeSamples } from './melodyAudio';
import { MelodyChart } from './MelodyChart';
import { useNativeMelody } from './useNativeMelody';
import {
  DRAWING,
  ENGINE_FAILED,
  HOW_TO_READ,
  NATIVE_LOADING,
  NATIVE_MISSING,
  ONE_READING,
  ROUGH_NOTE,
  TAKE_FAILED,
  TAKE_MELODY_NOTE,
  TAKE_TOO_SHORT,
  TAKE_UNCLEAR,
} from './melodyCopy';

/**
 * Melody Mirror inside the Lab's Compare step (plan Stage 2b, ADR 0018): the
 * take the learner just made, drawn over the native reading. No recorder of
 * its own — the take already exists — and no new request with the voice: the
 * analysis runs on the device, the take stays in `LabPractice`'s memory. The
 * Compare step's own "Play both" already plays the two.
 */
export function TakeMelody({ sentence, take }: { sentence: string; take: Blob }) {
  const { native, retry } = useNativeMelody(sentence);
  const [view, setView] = useState<MelodyView | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (native.kind !== 'ready') return;
    let cancelled = false;
    setView(null);
    setNotice(null);
    takeSamples(take)
      .then((samples) => {
        if (cancelled) return;
        const next = native.engine.buildMelody(native.engine.analyseVoice(samples), native.analysis);
        if (!next) return;
        setView(next);
        if (next.learnerVoice === 'clear') track({ name: 'melody_mirror_take', props: {} });
        else setNotice(TAKE_UNCLEAR);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setView(native.view);
        setNotice(err instanceof AudioTooShortError ? TAKE_TOO_SHORT : TAKE_FAILED);
      });
    return () => {
      cancelled = true;
    };
  }, [native, take]);

  return (
    <div className="space-y-3 rounded-card border border-hairline bg-surface p-4" data-testid="lab-melody">
      {native.kind === 'loading' && <p className="text-body-s text-ink-muted" aria-live="polite">{NATIVE_LOADING}</p>}
      {native.kind === 'missing' && <p className="text-body-s text-ink" data-testid="lab-melody-missing">{NATIVE_MISSING}</p>}
      {native.kind === 'failed' && (
        <div className="flex flex-col items-start gap-2">
          <p className="text-body-s text-ink">{ENGINE_FAILED}</p>
          <Button variant="secondary" size="sm" onClick={retry}>Try again</Button>
        </div>
      )}
      {native.kind === 'ready' && !view && <p className="text-body-s text-ink-muted" aria-live="polite">{DRAWING}</p>}
      {native.kind === 'ready' && view && (
        <>
          <p className="text-caption text-ink-muted">{TAKE_MELODY_NOTE}</p>
          <MelodyChart view={view} sentence={sentence} />
          {view.alignment === 'rough' && <p className="text-caption text-ink-muted">{ROUGH_NOTE}</p>}
          {notice && <p className="text-body-s text-ink" role="status" data-testid="lab-melody-notice">{notice}</p>}
          <p className="text-caption text-ink-muted">{HOW_TO_READ} {ONE_READING}</p>
        </>
      )}
    </div>
  );
}
