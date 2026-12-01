import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { TTS } from '../../../services/tts/ttsService';

interface AudioSpeakButtonProps {
  text: string;
  label?: string;
  rate?: number;
  compact?: boolean;
}

/**
 * SSR-safe French audio playback button powered by `TTS`.
 * Uses `speechSynthesis` in the browser and safely no-ops during prerender.
 */
export function AudioSpeakButton({ text, label = 'Listen', rate = 0.9, compact = false }: AudioSpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (speaking) TTS.stop();
    };
  }, [speaking]);

  const handleClick = () => {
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
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={speaking ? `Stop audio for: ${text}` : `Listen in French: ${text}`}
      aria-pressed={speaking}
      className={`mk-focus inline-flex items-center gap-1.5 rounded-full border mk-hairline-strong font-medium transition-colors ${
        compact ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs'
      }`}
      style={{
        background: speaking ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
        color: speaking ? 'var(--mk-accent)' : 'var(--mk-ink)',
        borderColor: speaking ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
      }}
    >
      {speaking ? <Square className="w-3.5 h-3.5" aria-hidden="true" /> : <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />}
      <span>{speaking ? 'Stop' : label}</span>
    </button>
  );
}
