import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { TTS } from '../../../services/tts/ttsService';

interface AudioButtonProps {
  text: string;
  label?: string;
  ariaLabel: string;
  rate?: number;
  compact?: boolean;
}

/**
 * SSR-safe French audio playback button using the shared TTS service.
 * Never accesses window/speechSynthesis during render.
 */
export function AudioButton({ text, label, ariaLabel, rate = 0.9, compact = false }: AudioButtonProps) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (playing) {
        TTS.stop();
      }
    };
  }, [playing]);

  const handleClick = () => {
    if (typeof window === 'undefined' || !TTS.isSupported()) return;
    if (playing) {
      TTS.stop();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    TTS.speak(text, { rate })
      .catch(() => {
        // Ignore browser autoplay/synthesis interruptions cleanly
      })
      .finally(() => {
        setPlaying(false);
      });
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel}
        aria-pressed={playing}
        title={ariaLabel}
        className="mk-focus inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors shrink-0"
        style={{
          borderColor: playing ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
          background: playing ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
          color: playing ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
        }}
      >
        <Volume2 className="w-4 h-4" aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      aria-pressed={playing}
      className="mk-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors shrink-0"
      style={{
        borderColor: playing ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
        background: playing ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
        color: playing ? 'var(--mk-accent)' : 'var(--mk-ink)',
      }}
    >
      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
      <span>{playing ? 'Playing…' : label ?? 'Listen'}</span>
    </button>
  );
}
