import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { TTS } from '../../../services/tts/ttsService';

interface SpeakButtonProps {
  text: string;
  label?: string;
  rate?: number;
  size?: 'sm' | 'md';
  variant?: 'default' | 'subtle';
}

/**
 * SSR-safe French pronunciation audio button powered by `TTS` (Web Speech fr-FR).
 * Never touches `window` or `speechSynthesis` during render.
 */
export function SpeakButton({
  text,
  label = 'Listen',
  rate = 0.88,
  size = 'sm',
  variant = 'default',
}: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (speaking) TTS.stop();
    };
  }, [speaking]);

  function handleClick() {
    if (!TTS.isSupported()) return;
    if (speaking) {
      TTS.stop();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    TTS.speak(text, { rate })
      .catch(() => {})
      .finally(() => {
        setSpeaking(false);
      });
  }

  const sizeClass =
    size === 'md'
      ? 'px-3.5 py-2 text-sm min-h-[40px] gap-2'
      : 'px-2.5 py-1.5 text-xs min-h-[34px] gap-1.5';

  const style =
    variant === 'subtle'
      ? {
          borderColor: speaking ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
          background: speaking ? 'var(--mk-accent-soft)' : 'transparent',
          color: speaking ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
        }
      : {
          borderColor: speaking ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
          background: speaking ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
          color: speaking ? 'var(--mk-accent)' : 'var(--mk-ink)',
        };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${speaking ? 'Stop audio' : label}: ${text}`}
      aria-pressed={speaking}
      className={`mk-focus inline-flex items-center justify-center rounded-full border font-medium transition-colors ${sizeClass}`}
      style={style}
    >
      {speaking ? (
        <Square size={size === 'md' ? 14 : 12} aria-hidden="true" />
      ) : (
        <Volume2 size={size === 'md' ? 15 : 13} aria-hidden="true" />
      )}
      <span>{speaking ? 'Stop' : label}</span>
    </button>
  );
}
