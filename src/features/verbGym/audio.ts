import { useCallback, useEffect, useRef, useState } from 'react';
import { TTS } from '../../services/tts/ttsService';

/**
 * What Verb Gym hears and says. The forms are *generated* (infinite drills), so
 * none of them is in the recorded-voice catalogue and none costs Azure
 * characters: every one is said by the browser's own French voice. An English
 * voice reading French would teach the wrong sound, so with no French voice the
 * hear mode is simply not offered.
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

/** Whether the device is online (speech recognition runs on a server). */
export function useOnline(): boolean {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine !== false));
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

/** Whether this browser can turn speech into text at all. */
export function sayIsSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

export interface Speaker {
  /** Which speed is sounding now, if any. */
  playing: Speed | null;
  /** Says `text`; resolves when it ends or is cut off. Never rejects. */
  speak: (text: string, speed?: Speed) => Promise<void>;
  stop: () => void;
}

/** Plays one line at a time through the browser voice, and goes quiet when the screen does. */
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
