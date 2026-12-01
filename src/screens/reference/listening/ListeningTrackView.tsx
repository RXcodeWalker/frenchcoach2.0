import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  LISTENING_HUB_PATH,
  LISTENING_TRACKS,
  getListeningTrack,
  getSeoForPath,
  listeningPath,
  type ListeningTrack,
} from '../../../data/reference/listening';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import {
  PLAYBACK_SPEEDS,
  isSpeechSupported,
  pauseSpeech,
  playLineSequence,
  resumeSpeech,
  speakPhrase,
  stopSpeech,
  type PlaybackSpeed,
} from './speechPlayer';

type PlayerStatus = 'idle' | 'playing' | 'paused';

export function ListeningTrackView({ slug }: { slug: string }) {
  const track = getListeningTrack(slug);
  if (!track) return <ListeningNotFound />;
  return <ListeningTrackContent key={track.slug} track={track} />;
}

function ListeningTrackContent({ track }: { track: ListeningTrack }) {
  const path = listeningPath(track.slug);
  const seo = getSeoForPath(path);

  const [speechSupported, setSpeechSupported] = useState(true);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1.0);
  const [showTranscript, setShowTranscript] = useState(true);
  const [showEnglish, setShowEnglish] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const cancelRef = useRef<(() => void) | null>(null);
  const speakerMap = new Map(track.speakers.map((s) => [s.id, s]));

  useEffect(() => {
    setSpeechSupported(isSpeechSupported());
    return () => {
      cancelRef.current?.();
      cancelRef.current = null;
      stopSpeech();
    };
  }, []);

  const startFromLine = (startIndex: number, chosenSpeed: PlaybackSpeed = speed) => {
    setAudioError(null);
    cancelRef.current?.();
    setStatus('playing');
    setActiveIndex(startIndex);
    cancelRef.current = playLineSequence(track.lines, track.speakers, startIndex, chosenSpeed, {
      onLineStart: (idx) => setActiveIndex(idx),
      onFinish: () => {
        setStatus('idle');
        setActiveIndex(null);
        cancelRef.current = null;
      },
      onError: () => {
        setStatus('idle');
        setActiveIndex(null);
        cancelRef.current = null;
        setAudioError('Audio playback could not start in this browser. You can still read the transcript below.');
      },
    });
  };

  const handlePlayPause = () => {
    if (!speechSupported) {
      setAudioError('Browser speech synthesis is unavailable here. Use the transcript and questions below.');
      return;
    }
    if (status === 'playing') {
      pauseSpeech();
      setStatus('paused');
      return;
    }
    if (status === 'paused') {
      resumeSpeech();
      setStatus('playing');
      return;
    }
    startFromLine(0);
  };

  const handleRestart = () => {
    if (!speechSupported) return;
    startFromLine(0);
  };

  const handleStop = () => {
    cancelRef.current?.();
    cancelRef.current = null;
    stopSpeech();
    setStatus('idle');
    setActiveIndex(null);
  };

  const handleSpeedChange = (nextSpeed: PlaybackSpeed) => {
    setSpeed(nextSpeed);
    if (status === 'playing' && activeIndex !== null) {
      startFromLine(activeIndex, nextSpeed);
    } else if (status === 'paused') {
      handleStop();
    }
  };

  const handleSpeakPhrase = (phrase: string) => {
    if (!speechSupported) return;
    cancelRef.current?.();
    cancelRef.current = null;
    setStatus('idle');
    setActiveIndex(null);
    speakPhrase(phrase, speed);
  };

  const relatedTracks = track.related
    .map((s) => getListeningTrack(s))
    .filter((t): t is ListeningTrack => t !== undefined);

  const correctCount = track.questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0,
  );
  const answeredCount = Object.keys(answers).length;
  const progressPct =
    activeIndex !== null ? Math.round(((activeIndex + 1) / track.lines.length) * 100) : 0;

  return (
    <MarketingLayout
      route={path}
      seo={seo}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Listening Library', href: LISTENING_HUB_PATH },
        { label: track.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Eyebrow>
              Listening Library · {track.level} · {track.format === 'dialogue' ? 'Dialogue' : 'Audio Story'}
            </Eyebrow>
          </div>
          <h1 className="font-display text-3xl md:text-5xl leading-tight mb-2">
            {track.title}
          </h1>
          <p className="text-xl font-medium mb-4" style={{ color: 'var(--mk-accent)' }}>
            <Fr>{track.frTitle}</Fr>
          </p>
          <p className="text-base md:text-lg leading-relaxed mb-5" style={MUTED}>
            {track.summary}
          </p>

          <div className="rounded-xl border mk-hairline p-4 text-sm flex flex-wrap gap-x-6 gap-y-2" style={{ background: 'var(--mk-surface)' }}>
            <span>
              <strong style={{ color: 'var(--mk-ink)' }}>Topic:</strong>{' '}
              <span style={MUTED}>{track.topic}</span>
            </span>
            <span>
              <strong style={{ color: 'var(--mk-ink)' }}>Duration:</strong>{' '}
              <span style={MUTED}>{track.durationLabel}</span>
            </span>
            <span>
              <strong style={{ color: 'var(--mk-ink)' }}>Speakers:</strong>{' '}
              <span style={MUTED}>{track.speakers.map((s) => `${s.name} (${s.role})`).join(', ')}</span>
            </span>
          </div>
        </header>

        {/* Graded Audio Player */}
        <section aria-label="Audio player" className="rounded-2xl border mk-hairline p-6 space-y-5" style={{ background: 'var(--mk-card)' }}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl">Audio Player</h2>
              <p className="text-sm" style={MUTED}>
                {status === 'playing' && activeIndex !== null
                  ? `Playing line ${activeIndex + 1} of ${track.lines.length} — ${speakerMap.get(track.lines[activeIndex].speaker)?.name ?? 'Speaker'}`
                  : status === 'paused' && activeIndex !== null
                    ? `Paused at line ${activeIndex + 1} of ${track.lines.length}`
                    : `Press Play to hear all ${track.lines.length} lines in French`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePlayPause}
                className="mk-cta mk-focus inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full text-sm font-semibold"
              >
                {status === 'playing' ? (
                  <>
                    <Pause size={16} aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play size={16} aria-hidden="true" />
                    {status === 'paused' ? 'Resume' : 'Play'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleRestart}
                className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full border mk-hairline-strong text-sm font-semibold"
              >
                <RotateCcw size={15} aria-hidden="true" />
                Restart
              </button>

              {status !== 'idle' && (
                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="Stop playback"
                  className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-full border mk-hairline-strong text-sm font-semibold"
                >
                  <Square size={14} aria-hidden="true" />
                  Stop
                </button>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div
              className="h-2 rounded-full overflow-hidden"
              style={{ background: 'var(--mk-surface)' }}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPct}
              aria-label="Playback progress"
            >
              <div
                className="h-full transition-all duration-300 rounded-full"
                style={{ width: `${progressPct}%`, background: 'var(--mk-accent-strong)' }}
              />
            </div>
          </div>

          {/* Speed & Transcript Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t mk-hairline">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Playback speed">
              <span className="text-xs font-semibold uppercase tracking-wide mr-1" style={FAINT}>
                Speed
              </span>
              {PLAYBACK_SPEEDS.map((s) => {
                const active = speed === s;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSpeedChange(s)}
                    className="mk-focus px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                    style={{
                      borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline)',
                      background: active ? 'var(--mk-accent-soft)' : 'transparent',
                      color: active ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                    }}
                  >
                    {s.toFixed(s === 1 ? 1 : 2).replace(/\.00$/, '.0')}x
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={showTranscript}
                onClick={() => setShowTranscript((v) => !v)}
                className="mk-focus inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border mk-hairline-strong"
                style={{
                  background: showTranscript ? 'var(--mk-accent-soft)' : 'transparent',
                  color: showTranscript ? 'var(--mk-accent)' : 'var(--mk-ink)',
                }}
              >
                {showTranscript ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                {showTranscript ? 'Hide transcript' : 'Show transcript'}
              </button>

              {showTranscript && (
                <button
                  type="button"
                  aria-pressed={showEnglish}
                  onClick={() => setShowEnglish((v) => !v)}
                  className="mk-focus inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border mk-hairline"
                  style={{
                    background: showEnglish ? 'var(--mk-accent-soft)' : 'transparent',
                    color: showEnglish ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                  }}
                >
                  {showEnglish ? 'Hide English' : 'Show English'}
                </button>
              )}
            </div>
          </div>

          {(!speechSupported || audioError) && (
            <p className="text-sm rounded-xl p-3 border mk-hairline" style={{ color: 'var(--mk-warn)', background: 'var(--mk-surface)' }}>
              {audioError ?? 'Speech synthesis is not supported in this browser. You can still use the transcript and comprehension questions below.'}
            </p>
          )}
        </section>

        {/* Listening Tip */}
        <section className="rounded-xl border-l-2 pl-4 py-1" style={{ borderColor: 'var(--mk-accent)' }}>
          <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
            Listening focus
          </p>
          <p className="text-sm leading-relaxed" style={MUTED}>
            {track.listeningTip}
          </p>
        </section>

        {/* Transcript */}
        <section aria-label="Transcript">
          <h2 className="font-display text-2xl mb-4">Transcript</h2>
          {!showTranscript ? (
            <div className="rounded-2xl border mk-hairline p-6 text-center" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-base mb-3" style={MUTED}>
                The French transcript is hidden so you can focus on listening first.
              </p>
              <button
                type="button"
                onClick={() => setShowTranscript(true)}
                className="mk-cta-secondary mk-focus px-4 py-2 rounded-full border mk-hairline-strong text-sm font-semibold"
              >
                Reveal transcript
              </button>
            </div>
          ) : (
            <ol className="space-y-3">
              {track.lines.map((line, index) => {
                const speaker = speakerMap.get(line.speaker);
                const isActive = activeIndex === index;
                return (
                  <li
                    key={line.id}
                    aria-current={isActive ? 'true' : undefined}
                    className="rounded-xl border p-4 transition-colors"
                    style={{
                      borderColor: isActive ? 'var(--mk-accent)' : 'var(--mk-hairline)',
                      background: isActive ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                            {speaker?.name ?? line.speaker}
                          </span>
                          <span className="text-xs" style={FAINT}>
                            · {speaker?.role}
                          </span>
                        </div>
                        <p className="text-base leading-relaxed">
                          <Fr>{line.fr}</Fr>
                        </p>
                        {showEnglish && (
                          <p className="text-sm leading-relaxed" style={MUTED}>
                            {line.en}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => startFromLine(index)}
                        aria-label={`Play from line ${index + 1}`}
                        className="mk-focus shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full border mk-hairline hover:border-[var(--mk-accent)]"
                        style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
                      >
                        <Volume2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Key Phrases */}
        <section>
          <h2 className="font-display text-2xl mb-4">Key phrases to notice</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {track.keyPhrases.map((kp) => (
              <li
                key={kp.fr}
                className="rounded-xl border mk-hairline p-4 flex items-center justify-between gap-3"
                style={{ background: 'var(--mk-surface)' }}
              >
                <div>
                  <p className="font-semibold text-base">
                    <Fr>{kp.fr}</Fr>
                  </p>
                  <p className="text-sm" style={MUTED}>
                    {kp.en}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSpeakPhrase(kp.fr)}
                  aria-label={`Listen to ${kp.fr}`}
                  className="mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline"
                  style={{ background: 'var(--mk-card)' }}
                >
                  <Volume2 size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Comprehension Questions */}
        <section aria-label="Comprehension check">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-2xl">Comprehension check</h2>
            {answeredCount > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold" style={{ color: 'var(--mk-accent)' }}>
                  Score: {correctCount} / {track.questions.length}
                </span>
                <button
                  type="button"
                  onClick={() => setAnswers({})}
                  className="mk-link mk-focus text-xs font-semibold underline"
                >
                  Reset quiz
                </button>
              </div>
            )}
          </div>

          <div className="space-y-5">
            {track.questions.map((q, qi) => {
              const selected = answers[q.id];
              const hasAnswered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;
              return (
                <article
                  key={q.id}
                  className="rounded-2xl border mk-hairline p-5 space-y-3"
                  style={{ background: 'var(--mk-card)' }}
                >
                  <h3 className="text-base font-semibold">
                    {qi + 1}. {q.prompt}
                  </h3>
                  <div className="grid gap-2">
                    {q.options.map((opt, oi) => {
                      const chosen = selected === oi;
                      const showRight = hasAnswered && oi === q.correctIndex;
                      const showWrong = hasAnswered && chosen && !isCorrect;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                          aria-pressed={chosen}
                          className="mk-focus text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3"
                          style={{
                            borderColor: showRight
                              ? 'var(--mk-good)'
                              : showWrong
                                ? 'var(--mk-bad)'
                                : chosen
                                  ? 'var(--mk-accent)'
                                  : 'var(--mk-hairline)',
                            background: showRight
                              ? 'rgba(52, 211, 153, 0.1)'
                              : showWrong
                                ? 'rgba(248, 113, 113, 0.1)'
                                : 'var(--mk-surface)',
                          }}
                        >
                          <span>{opt}</span>
                          {showRight && <CheckCircle2 size={16} style={{ color: 'var(--mk-good)' }} aria-hidden="true" />}
                          {showWrong && <XCircle size={16} style={{ color: 'var(--mk-bad)' }} aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                  {hasAnswered && (
                    <p
                      className="text-sm pt-1"
                      style={{ color: isCorrect ? 'var(--mk-good)' : 'var(--mk-bad)' }}
                    >
                      {isCorrect ? 'Correct! ' : 'Not quite. '}
                      <span style={MUTED}>{q.explanation}</span>
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <PracticePanel
          heading="Practise speaking on this topic"
          body="Record your own French answers to everyday questions and get instant feedback. Free to start."
          button="Start practising free"
          cta="listening_page_start"
          to="/learn"
        />

        <section>
          <h2 className="font-display text-2xl mb-4">Keep listening</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedTracks.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={listeningPath(rel.slug)}
                title={rel.title}
                sub={`${rel.level} · ${rel.format === 'dialogue' ? 'Dialogue' : 'Story'} · ${rel.durationLabel}`}
              />
            ))}
            <LinkCard
              href={LISTENING_HUB_PATH}
              title={`All ${LISTENING_TRACKS.length} listening tracks`}
              sub="Browse A1, A2, and B1 audio dialogues and stories"
            />
            <LinkCard
              href="/reading"
              title="Reading Room"
              sub="Graded French passages with tap-a-word dictionary"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function ListeningNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Listening track not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no listening track at that address. Every audio dialogue and story is listed in the{' '}
          <a href={LISTENING_HUB_PATH} className="mk-link">
            Listening Library
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
