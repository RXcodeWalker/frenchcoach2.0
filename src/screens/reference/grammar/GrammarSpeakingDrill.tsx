import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Mic, Play, RotateCcw, Square } from 'lucide-react';
import type { GrammarSpeakingDrill as GrammarSpeakingDrillData } from '../../../data/reference/grammar/types';
import { startPractisingFree } from '../../../components/marketing/startPractisingFree';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from './AudioSpeakButton';

interface Props {
  drill: GrammarSpeakingDrillData;
}

type RecStatus = 'idle' | 'recording' | 'recorded' | 'unsupported';

/**
 * Interactive speaking drill that works completely offline / unauthenticated.
 * Supports optional browser MediaRecorder self-playback, audio model answer,
 * and self-check criteria. Safe for SSR/prerender.
 */
export function GrammarSpeakingDrill({ drill }: Props) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [hideModel, setHideModel] = useState(false);
  const [recStatus, setRecStatus] = useState<RecStatus>('idle');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recError, setRecError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setRecError(null);
    if (
      typeof window === 'undefined' ||
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecStatus('unsupported');
      setRecError('Microphone recording is not available in this browser. Say your sentence out loud and compare with the model below.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setRecStatus('recorded');
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };

      recorder.start();
      setRecStatus('recording');
    } catch {
      setRecStatus('idle');
      setRecError('Microphone permission was blocked. You can still speak your answer out loud and compare it with the audio model.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const playRecording = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  const resetRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setRecStatus('idle');
    setRecError(null);
  };

  const toggleChecklist = (index: number) => {
    setChecked((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const checkedCount = drill.checklist.filter((_, idx) => checked[idx]).length;

  return (
    <div className="mk-card rounded-2xl p-6 md:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
            Try saying it out loud
          </p>
          <p className="text-base font-medium leading-relaxed">{drill.promptEn}</p>
        </div>
        <span className="mk-chip text-xs font-medium px-3 py-1 rounded-full shrink-0">
          Target: <Fr>{drill.targetPattern}</Fr>
        </span>
      </div>

      {drill.promptFr && (
        <div className="rounded-xl border mk-hairline p-4 flex flex-wrap items-center justify-between gap-3" style={{ background: 'var(--mk-surface)' }}>
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wide mb-0.5" style={FAINT}>
              Prompt question
            </span>
            <Fr as="p" className="text-base font-semibold">
              {drill.promptFr}
            </Fr>
          </div>
          <AudioSpeakButton text={drill.promptFr} label="Hear prompt" compact />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {recStatus === 'recording' ? (
          <button
            type="button"
            onClick={stopRecording}
            className="mk-focus inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
            style={{ background: 'var(--mk-bad)', color: '#FFFFFF' }}
          >
            <Square className="w-4 h-4" aria-hidden="true" />
            Stop recording
          </button>
        ) : (
          <button
            type="button"
            onClick={startRecording}
            className="mk-cta mk-focus inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            {recStatus === 'recorded' ? 'Re-record' : 'Record yourself'}
          </button>
        )}

        {recStatus === 'recorded' && audioUrl && (
          <>
            <button
              type="button"
              onClick={playRecording}
              className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 rounded-full border mk-hairline-strong px-4 py-2 text-sm font-semibold"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              Play my voice
            </button>
            <button
              type="button"
              onClick={resetRecording}
              className="mk-focus inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium"
              style={MUTED}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
            <audio ref={audioRef} src={audioUrl} className="sr-only" />
          </>
        )}

        <button
          type="button"
          onClick={() => setHideModel((h) => !h)}
          className="mk-cta-secondary mk-focus inline-flex items-center rounded-full border mk-hairline-strong px-4 py-2 text-xs font-semibold ml-auto"
        >
          {hideModel ? 'Show model answer' : 'Hide model while speaking'}
        </button>
      </div>

      {recError && (
        <p className="text-xs leading-relaxed" style={{ color: 'var(--mk-warn)' }} role="status">
          {recError}
        </p>
      )}

      {!hideModel && (
        <div className="rounded-xl border mk-hairline p-4 space-y-2" style={{ background: 'var(--mk-surface)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
              Model response
            </span>
            <div className="flex items-center gap-2">
              <AudioSpeakButton text={drill.modelAnswerFr} label="Listen" compact />
              <AudioSpeakButton text={drill.modelAnswerFr} label="Slow" rate={0.72} compact />
            </div>
          </div>
          <Fr as="p" className="text-base font-medium leading-relaxed">
            {drill.modelAnswerFr}
          </Fr>
          <p className="text-sm leading-relaxed" style={MUTED}>
            {drill.modelAnswerEn}
          </p>
        </div>
      )}

      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
            Self-check ({checkedCount}/{drill.checklist.length})
          </p>
          {drill.learnTopic && (
            <button
              type="button"
              onClick={() =>
                startPractisingFree('grammar_page_start', `/learn?topic=${encodeURIComponent(drill.learnTopic!)}`)
              }
              className="mk-link mk-focus text-xs font-semibold underline"
            >
              Practise this topic in Learn →
            </button>
          )}
        </div>
        <ul className="space-y-2">
          {drill.checklist.map((item, idx) => {
            const isChecked = !!checked[idx];
            return (
              <li key={item}>
                <label className="flex items-start gap-2.5 text-sm cursor-pointer select-none" style={MUTED}>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleChecklist(idx)}
                    className="mt-0.5 accent-violet-600 rounded"
                  />
                  <span className="flex items-center gap-1.5">
                    {isChecked && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--mk-good)' }} aria-hidden="true" />}
                    <span>{item}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
