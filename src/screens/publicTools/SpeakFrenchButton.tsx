import { useCallback, useState } from 'react';
import { TTS } from '../../services/tts/ttsService';

/** Browser French speech only — no recorded catalogue, no API quota. */
export function SpeakFrenchButton({ text, label = 'Listen' }: { text: string; label?: string }) {
  const [busy, setBusy] = useState(false);
  const onClick = useCallback(() => {
    if (!text.trim() || busy) return;
    if (!TTS.isSupported()) return;
    setBusy(true);
    void TTS.speak(text, { recorded: false }).finally(() => setBusy(false));
  }, [text, busy]);

  if (!TTS.isSupported()) {
    return (
      <p className="text-sm" style={{ color: 'var(--mk-ink-faint)' }}>
        Listening needs a browser that supports speech synthesis.
      </p>
    );
  }

  return (
    <button
      type="button"
      className="mk-focus rounded-lg border mk-hairline px-4 py-2 text-sm font-semibold"
      style={{ background: 'var(--mk-surface)' }}
      disabled={!text.trim() || busy}
      onClick={onClick}
    >
      {busy ? 'Playing…' : label}
    </button>
  );
}