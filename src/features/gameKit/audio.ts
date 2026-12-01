import { useCallback, useEffect, useRef, useState } from 'react';
import { TTS } from '../../services/tts/ttsService';

/**
 * What the drill games say. Their French is generated or authored in the app,
 * so it is spoken by the browser's own French voice (no recording, no request,
 * no Azure characters). An English voice reading French would teach the wrong
 * sound, so with no French voice there is simply nothing to play.
 */

/** The slow replay: the browser voice's 0.6 (the same as Shadowing's "slow"). */
export const SLOW_RATE = 0.6;
export type Speed = 'normal' | 'slow';
export type VoiceStatus = 'checking' | 'ready' | 'none';

export function useFrenchVoice(): VoiceStatus {
  const [status, setStatus] = useState<VoiceStatus>(() => (TTS.canSpeakFrench(false) ? 'ready' : 'checking'));
  useEffect(() => {
    let live = true;
    void TTS.ensureVoiceReady().then(() => {
      if (live) setStatus(TTS.canSpeakFrench(false) ? 'ready' : 'none');
    });
    return () => {
      live = false;
    };
  }, []);
  return status;
}

export interface Speaker {
  /** Which speed is sounding now, if any. */
  playing: Speed | null;
  /** Says `text`; resolves when it ends or is cut off. Never rejects. */
  speak: (text: string, speed?: Speed) => Promise<void>;
  stop: () => void;
}

/** Plays one line at a time, and goes quiet when the screen goes. */
export function useSpeaker(): Speaker {
  const [playing, setPlaying] = useState<Speed | null>(null);
  const run = useRef(0);

  const speak = useCallback(async (text: string, speed: Speed = 'normal') => {
    const mine = ++run.current;
    await TTS.ensureVoiceReady();
    if (mine !== run.current || !TTS.canSpeakFrench(false)) return;
    setPlaying(speed);
    try {
      await TTS.speak(text, { rate: speed === 'slow' ? SLOW_RATE : undefined });
    } catch {
      // a voice that fails to speak is just silent
    }
    if (run.current === mine) setPlaying(null);
  }, []);

  const stop = useCallback(() => {
    run.current += 1;
    TTS.stop();
    setPlaying(null);
  }, []);

  useEffect(
    () => () => {
      run.current += 1;
      TTS.stop();
    },
    [],
  );

  return { playing, speak, stop };
}
