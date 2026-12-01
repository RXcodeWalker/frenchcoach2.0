import { Volume2 } from 'lucide-react';
import { PlayIconButton } from '../../components/ui/PlayButton';
import { TTS } from '../../services/tts/ttsService';
import type { Gender, Strength } from '../../data/genderDetective';
import { STRENGTH_LABEL, splitEnding } from './reveal';

/** A word with its ending underlined, when the ending is what the rule is about. */
export function WordWithEnding({ word, ending, className = '' }: { word: string; ending?: string; className?: string }) {
  const { stem, ending: tail } = splitEnding(word, ending);
  return (
    <span lang="fr" className={className}>
      {stem}
      {tail && <span className="underline decoration-2 underline-offset-[6px] decoration-action">{tail}</span>}
    </span>
  );
}

const STRENGTH_CLASS: Record<Strength, string> = {
  solid: 'bg-progress-soft text-progress-text',
  good: 'bg-info-soft text-info-text',
  rough: 'bg-action-soft text-action-text',
  mixed: 'bg-surface-recessed text-ink-muted',
};

/** How far to trust a rule, always as words as well as a colour. */
export function StrengthTag({ strength }: { strength: Strength }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-pill px-2.5 text-[12px] font-semibold ${STRENGTH_CLASS[strength]}`} data-testid="gender-strength">
      {STRENGTH_LABEL[strength]}
    </span>
  );
}

export function GenderTag({ gender }: { gender: Gender | null }) {
  const text = gender === 'm' ? 'Masculine' : gender === 'f' ? 'Feminine' : 'Either';
  return <span className="inline-flex h-6 items-center rounded-pill border border-hairline-strong px-2.5 text-[12px] font-semibold text-ink-muted">{text}</span>;
}

/** Says a phrase with the browser's French voice. Disabled when the device has none. */
export function HearButton({ text, label, disabled }: { text: string; label?: string; disabled?: boolean }) {
  return (
    <PlayIconButton
      prominent
      size={16}
      disabled={disabled}
      label={label ?? `Hear “${text}”`}
      icon={<Volume2 size={16} aria-hidden="true" />}
      play={() => TTS.speak(text)}
    />
  );
}

/** The last answers on a rule as small marks: filled for right, outlined for slips. */
export function TrailDots({ trail }: { trail: string | undefined }) {
  const marks = [...(trail ?? '')];
  if (marks.length === 0) return <span className="text-[12px] text-ink-subtle">Not tried yet</span>;
  const right = marks.filter(m => m === '1').length;
  return (
    <span role="img" aria-label={`${right} of the last ${marks.length} answers right`} className="inline-flex items-center gap-1">
      {marks.map((m, i) => (
        <span key={i} aria-hidden="true" className={`h-2 w-2 rounded-pill ${m === '1' ? 'bg-progress' : 'border border-correction'}`} />
      ))}
    </span>
  );
}
