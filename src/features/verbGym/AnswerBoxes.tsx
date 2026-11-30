import { useState, type RefObject } from 'react';
import { Mic } from 'lucide-react';
import { SpeakingConsentGate } from '../../components/SpeakingConsentGate';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useSpaceToRecord } from '../../lib/useSpaceToRecord';
import { useMicSilence } from '../../services/sound/useSfx';
import { useRecording } from '../recording/useRecording';
import type { Choice } from './drill';

/** The French letters a keyboard may not have. Tapping one types it at the cursor and keeps focus in the box. */
const LETTERS = ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'î', 'ï', 'ô', 'ù', 'û', 'ü', 'œ'] as const;

function AccentBar({ onInsert, disabled }: { onInsert: (letter: string) => void; disabled?: boolean }) {
  return (
    <div role="group" aria-label="French letters" className="flex flex-wrap gap-1.5" data-testid="verbgym-accents">
      {LETTERS.map(letter => (
        <button
          key={letter}
          type="button"
          disabled={disabled}
          aria-label={`Type ${letter}`}
          onMouseDown={e => e.preventDefault()}
          onClick={() => onInsert(letter)}
          lang="fr"
          className="flex h-10 min-w-10 items-center justify-center rounded-control border border-hairline-strong bg-surface px-2 text-[16px] font-semibold text-ink
            transition-colors duration-state ease-smooth hover:bg-track active:scale-[.97] disabled:bg-track disabled:text-ink-subtle"
        >
          {letter}
        </button>
      ))}
    </div>
  );
}

const FIELD =
  'h-12 w-full rounded-control border border-hairline-strong bg-surface px-3.5 text-[17px] text-ink placeholder:text-ink-subtle ' +
  'transition-colors duration-state ease-smooth focus:border-action focus:outline-none disabled:bg-track disabled:text-ink-subtle';

/**
 * Where a form is typed. Spell-check, autocorrect and capitalisation are off:
 * the field must not fix the spelling being tested.
 */
export function TypeAnswer({
  value, onChange, onSubmit, onEscape, inputRef, placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onEscape?: () => void;
  inputRef: RefObject<HTMLInputElement>;
  placeholder: string;
}) {
  const insert = (letter: string) => {
    const el = inputRef.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    onChange(value.slice(0, start) + letter + value.slice(end));
    const caret = start + letter.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };

  return (
    <div className="flex flex-col gap-2.5">
      <input
        ref={inputRef}
        type="text"
        value={value}
        lang="fr"
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="none"
        autoComplete="off"
        enterKeyHint="done"
        aria-label="Type the verb form"
        placeholder={placeholder}
        data-testid="verbgym-answer"
        className={FIELD}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            onSubmit();
          } else if (e.key === 'Escape' && onEscape) {
            e.preventDefault();
            // the dialog this opens also listens for Escape on `document`; this keydown is still on its way there
            e.stopPropagation();
            onEscape();
          }
        }}
      />
      <AccentBar onInsert={insert} />
    </div>
  );
}

/**
 * The say-it control: record, then review what the browser heard before it is
 * marked (a recogniser mishears; the learner decides whether to use it).
 * Consent-gated like every record control; captions only, no server of ours.
 */
export function SayAnswer({ onSubmit, onTypeInstead }: { onSubmit: (heard: string) => void; onTypeInstead: () => void }) {
  const { consentStatus } = useAuth();
  const blocked = consentStatus === 'pending';
  const rec = useRecording(blocked);
  useMicSilence(rec.isRecording);
  const [heard, setHeard] = useState<string | null>(null);

  const finish = () => {
    void rec.stop().then(text => setHeard(text.trim()));
  };
  const toggle = () => {
    if (rec.isRecording) finish();
    else {
      setHeard(null);
      rec.start();
    }
  };

  useSpaceToRecord({
    enabled: rec.sttSupported && !blocked && heard === null,
    isRecording: rec.isRecording,
    onStart: () => rec.start(),
    onStop: finish,
  });

  if (!rec.sttSupported) {
    return (
      <p className="text-[14px] text-ink-muted" data-testid="verbgym-no-stt">
        This browser cannot hear you. <button type="button" className="font-semibold text-action-text underline" onClick={onTypeInstead}>Type the answer instead</button>.
      </p>
    );
  }

  return (
    <SpeakingConsentGate>
      <div className="flex flex-col gap-3">
        {heard === null ? (
          <div className="flex flex-col items-center gap-2">
            <Button type="button" variant={rec.isRecording ? 'destructive' : 'primary'} size="lg" disabled={blocked} onClick={toggle} aria-pressed={rec.isRecording} data-testid="verbgym-mic">
              <Mic size={18} aria-hidden="true" />
              {rec.isRecording ? 'Stop' : 'Say it'}
            </Button>
            <p className="text-[13px] text-ink-muted">
              {rec.isRecording ? 'Listening…' : 'Say the whole phrase. Space starts and stops.'}
            </p>
            {rec.sttError === 'network' && <p className="text-[13px] text-correction-text">Speech needs a connection. Type the answer instead.</p>}
          </div>
        ) : (
          <div className="flex flex-col gap-3" data-testid="verbgym-heard">
            <div className="rounded-control bg-surface-recessed p-3">
              <p className="text-eyebrow uppercase text-ink-subtle">We heard</p>
              <p className="mt-1 text-[18px] font-semibold text-ink" lang="fr" data-testid="verbgym-heard-text">
                {heard === '' ? 'Nothing. Try again, closer to the microphone.' : `“${heard}”`}
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button size="lg" disabled={heard === ''} onClick={() => onSubmit(heard)} data-testid="verbgym-use-heard">Check this</Button>
              <Button size="lg" variant="secondary" onClick={() => setHeard(null)} data-testid="verbgym-say-again">Say it again</Button>
              <Button size="lg" variant="quiet" onClick={onTypeInstead}>Type it instead</Button>
            </div>
          </div>
        )}
      </div>
    </SpeakingConsentGate>
  );
}

/** Four choices for the two hear modes. After an answer the right one is marked, never by colour alone. */
export function ChoiceAnswer({
  options, picked, correctId, onPick,
}: {
  options: Choice[];
  picked: string | null;
  correctId: string | null;
  onPick: (id: string) => void;
}) {
  const settled = picked !== null;
  return (
    <div role="group" aria-label="Choices" className="grid gap-2 sm:grid-cols-2">
      {options.map((o, i) => {
        const isRight = settled && o.id === correctId;
        const isWrong = settled && o.id === picked && o.id !== correctId;
        return (
          <button
            key={o.id}
            type="button"
            disabled={settled}
            onClick={() => onPick(o.id)}
            data-testid={`verbgym-choice-${i}`}
            data-state={isRight ? 'right' : isWrong ? 'wrong' : undefined}
            lang="fr"
            className={`flex min-h-14 items-center justify-between gap-3 rounded-control border px-4 py-3 text-left text-[17px] font-semibold transition-colors duration-state ease-smooth active:scale-[.97]
              ${isRight ? 'border-progress bg-progress-soft text-progress-text' : isWrong ? 'border-correction bg-correction-soft text-correction-text' : 'border-hairline-strong bg-surface text-ink hover:bg-track disabled:text-ink-muted disabled:hover:bg-surface'}`}
          >
            <span>{o.label}</span>
            {isRight && <span className="text-[12px] font-semibold uppercase">Heard</span>}
            {isWrong && <span className="text-[12px] font-semibold uppercase">Your pick</span>}
          </button>
        );
      })}
    </div>
  );
}
