import { Mic } from 'lucide-react';
import { SpeakingConsentGate } from '../../components/SpeakingConsentGate';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useSpaceToRecord } from '../../lib/useSpaceToRecord';
import { useMicSilence } from '../../services/sound/useSfx';
import { useRecording } from '../recording/useRecording';

interface Props {
  /** The whole answer was said and the captions came back (possibly empty). */
  onHeard: (text: string) => void;
  /** Called as the microphone opens, so the answer being played back stops first. */
  onStart: () => void;
  /** Whether the learner has already said it (the button then offers another go). */
  said: boolean;
  /** Why saying is off, when it is (no speech recognition, or no connection). Null when it works. */
  offReason: string | null;
}

/**
 * The say-it control, the only place Answer Builder opens the microphone: the
 * browser's own captions, behind the consent gate and the shared recorder, no
 * server of ours, no AI quota. The learner reads their built answer aloud and
 * sees which parts the captions picked up. Nothing here judges how it sounded.
 */
export function SayAnswer({ onHeard, onStart, said, offReason }: Props) {
  const { consentStatus } = useAuth();
  const blocked = consentStatus === 'pending';
  const rec = useRecording(blocked);
  useMicSilence(rec.isRecording);

  const begin = () => {
    onStart();
    rec.start();
  };
  const finish = () => {
    void rec.stop().then(text => onHeard(text.trim()));
  };
  const toggle = () => (rec.isRecording ? finish() : begin());

  useSpaceToRecord({
    enabled: offReason === null && rec.sttSupported && !blocked,
    isRecording: rec.isRecording,
    onStart: begin,
    onStop: finish,
  });

  if (offReason !== null || !rec.sttSupported) {
    return (
      <p className="text-[14px] leading-[1.5] text-ink-muted" data-testid="ab-no-stt">
        Say it is off: {offReason ?? 'this browser cannot turn speech into text (Chrome and Edge can).'} Read your answer aloud on your own, then carry on.
      </p>
    );
  }

  return (
    <SpeakingConsentGate>
      <div className="flex flex-col items-start gap-2">
        <Button
          type="button"
          variant={rec.isRecording ? 'destructive' : said ? 'secondary' : 'primary'}
          size="lg"
          disabled={blocked}
          onClick={toggle}
          aria-pressed={rec.isRecording}
          data-testid="ab-mic"
        >
          <Mic size={18} aria-hidden="true" />
          {rec.isRecording ? 'Stop' : said ? 'Say it again' : 'Say your answer'}
        </Button>
        <p className="text-[13px] text-ink-muted">
          {rec.isRecording ? 'Listening… say the whole answer, then stop.' : 'Read the whole answer aloud. Space starts and stops.'}
        </p>
        {rec.sttError === 'network' && <p className="text-[13px] text-correction-text">Speech needs a connection. Read it aloud on your own, then carry on.</p>}
      </div>
    </SpeakingConsentGate>
  );
}
