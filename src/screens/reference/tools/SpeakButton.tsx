import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { TTS } from '../../../services/tts/ttsService';

export function SpeakButton({
  text,
  label = 'Listen',
  rate = 0.92,
  ariaLabel,
  compact = false,
}: {
  text: string;
  label?: string;
  rate?: number;
  ariaLabel?: string;
  compact?: boolean;
}) {
  const [speaking, setSpeaking] = useState(false);

  const handleClick = () => {
    if (!text.trim()) return;
    setSpeaking(true);
    TTS.speak(text, { rate })
      .catch(() => {})
      .finally(() => {
        setSpeaking(false);
      });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel ?? `Listen to ${text}`}
      className={`mk-focus mk-cta-secondary inline-flex items-center justify-center gap-2 rounded-xl border mk-hairline-strong font-medium transition-colors min-h-[44px] ${
        compact ? 'px-3 py-2 text-sm' : 'px-4 py-2.5 text-sm'
      }`}
      style={{
        background: speaking ? 'var(--mk-accent-soft)' : 'var(--mk-card)',
        color: speaking ? 'var(--mk-accent)' : 'var(--mk-ink)',
      }}
    >
      <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{speaking ? 'Speaking…' : label}</span>
    </button>
  );
}
