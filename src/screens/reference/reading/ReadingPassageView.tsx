import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  READING_HUB_PATH,
  READING_PASSAGES,
  getReadingPassage,
  getSeoForPath,
  lookupWord,
  readingPath,
  tokenizeFrenchSentence,
  type GlossaryEntry,
  type ReadingPassage,
} from '../../../data/reference/reading';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import {
  READ_SPEEDS,
  isReaderSpeechSupported,
  pauseReadingSpeech,
  playSentenceRange,
  resumeReadingSpeech,
  speakFrenchText,
  stopReadingSpeech,
  type ReadSpeed,
} from './speechReader';

type ReaderPlayStatus = 'idle' | 'playing' | 'paused';

interface SelectedWord {
  surface: string;
  lookupKey: string;
  entry: GlossaryEntry | undefined;
}

export function ReadingPassageView({ slug }: { slug: string }) {
  const passage = getReadingPassage(slug);
  if (!passage) return <ReadingNotFound />;
  return <ReadingPassageContent key={passage.slug} passage={passage} />;
}

function ReadingPassageContent({ passage }: { passage: ReadingPassage }) {
  const path = readingPath(passage.slug);
  const seo = getSeoForPath(path);

  const allSentences = useMemo(
    () => passage.paragraphs.flatMap((p) => p.sentences),
    [passage],
  );

  const [speechSupported, setSpeechSupported] = useState(true);
  const [playStatus, setPlayStatus] = useState<ReaderPlayStatus>('idle');
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);
  const [speed, setSpeed] = useState<ReadSpeed>(1.0);
  const [showTranslations, setShowTranslations] = useState(false);
  const [selectedWord, setSelectedWord] = useState<SelectedWord | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setSpeechSupported(isReaderSpeechSupported());
    return () => {
      cancelRef.current?.();
      cancelRef.current = null;
      stopReadingSpeech();
    };
  }, []);

  useEffect(() => {
    if (!selectedWord) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedWord(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedWord]);

  const startPlayback = (startIndex: number, singleOnly: boolean, chosenSpeed: ReadSpeed = speed) => {
    setAudioError(null);
    cancelRef.current?.();
    setPlayStatus('playing');
    setActiveSentenceId(allSentences[startIndex]?.id ?? null);
    cancelRef.current = playSentenceRange(allSentences, startIndex, chosenSpeed, singleOnly, {
      onSentenceStart: (sentenceId) => setActiveSentenceId(sentenceId),
      onFinish: () => {
        setPlayStatus('idle');
        setActiveSentenceId(null);
        cancelRef.current = null;
      },
      onError: () => {
        setPlayStatus('idle');
        setActiveSentenceId(null);
        cancelRef.current = null;
        setAudioError('Read-aloud audio could not start in this browser.');
      },
    });
  };

  const handlePlayPause = () => {
    if (!speechSupported) {
      setAudioError('Browser speech synthesis is unavailable here. You can still read and tap words below.');
      return;
    }
    if (playStatus === 'playing') {
      pauseReadingSpeech();
      setPlayStatus('paused');
      return;
    }
    if (playStatus === 'paused') {
      resumeReadingSpeech();
      setPlayStatus('playing');
      return;
    }
    startPlayback(0, false);
  };

  const handleStop = () => {
    cancelRef.current?.();
    cancelRef.current = null;
    stopReadingSpeech();
    setPlayStatus('idle');
    setActiveSentenceId(null);
  };

  const handleSpeedChange = (nextSpeed: ReadSpeed) => {
    setSpeed(nextSpeed);
    if (playStatus === 'playing' && activeSentenceId) {
      const idx = allSentences.findIndex((s) => s.id === activeSentenceId);
      if (idx >= 0) startPlayback(idx, false, nextSpeed);
    } else if (playStatus === 'paused') {
      handleStop();
    }
  };

  const handleTapWord = (surface: string, lookupKey: string) => {
    const entry = lookupWord(lookupKey, passage.glossary);
    setSelectedWord({ surface, lookupKey, entry });
  };

  const handlePronounce = (text: string) => {
    if (!speechSupported) return;
    cancelRef.current?.();
    cancelRef.current = null;
    setPlayStatus('idle');
    setActiveSentenceId(null);
    speakFrenchText(text, speed);
  };

  const relatedPassages = passage.related
    .map((s) => getReadingPassage(s))
    .filter((p): p is ReadingPassage => p !== undefined);

  const glossaryEntries = useMemo(() => {
    const seen = new Set<string>();
    const list: { key: string; entry: GlossaryEntry }[] = [];
    for (const [k, entry] of Object.entries(passage.glossary)) {
      if (seen.has(entry.lemma.toLowerCase())) continue;
      seen.add(entry.lemma.toLowerCase());
      list.push({ key: k, entry });
    }
    return list;
  }, [passage.glossary]);

  const correctCount = passage.questions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0,
  );
  const answeredCount = Object.keys(answers).length;

  return (
    <MarketingLayout
      route={path}
      seo={seo}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Reading Room', href: READING_HUB_PATH },
        { label: passage.title },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="max-w-3xl">
          <Eyebrow>
            Reading Room · {passage.level} · {passage.category}
          </Eyebrow>
          <h1 className="font-display text-3xl md:text-5xl leading-tight mb-2">
            {passage.title}
          </h1>
          <p className="text-xl font-medium mb-4" style={{ color: 'var(--mk-accent)' }}>
            <Fr>{passage.frTitle}</Fr>
          </p>
          <p className="text-base md:text-lg leading-relaxed mb-5" style={MUTED}>
            {passage.summary}
          </p>
          <div className="rounded-xl border mk-hairline p-4 text-sm flex flex-wrap gap-x-6 gap-y-2" style={{ background: 'var(--mk-surface)' }}>
            <span>
              <strong style={{ color: 'var(--mk-ink)' }}>Topic:</strong>{' '}
              <span style={MUTED}>{passage.topic}</span>
            </span>
            <span>
              <strong style={{ color: 'var(--mk-ink)' }}>Length:</strong>{' '}
              <span style={MUTED}>{passage.readTimeLabel} · {allSentences.length} sentences</span>
            </span>
          </div>
        </header>

        {/* Read-Aloud Controls */}
        <section aria-label="Read-aloud controls" className="rounded-2xl border mk-hairline p-5 space-y-4" style={{ background: 'var(--mk-card)' }}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl">Read-Aloud &amp; Dictionary Mode</h2>
              <p className="text-sm" style={MUTED}>
                Tap any French word for a dictionary look-up, or press Play to hear the full passage.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePlayPause}
                className="mk-cta mk-focus inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full text-sm font-semibold"
              >
                {playStatus === 'playing' ? (
                  <>
                    <Pause size={16} aria-hidden="true" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play size={16} aria-hidden="true" />
                    {playStatus === 'paused' ? 'Resume' : 'Read passage aloud'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => speechSupported && startPlayback(0, false)}
                className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full border mk-hairline-strong text-sm font-semibold"
              >
                <RotateCcw size={15} aria-hidden="true" />
                Restart
              </button>

              {playStatus !== 'idle' && (
                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="Stop read-aloud"
                  className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-full border mk-hairline-strong text-sm font-semibold"
                >
                  <Square size={14} aria-hidden="true" />
                  Stop
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t mk-hairline">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Read-aloud speed">
              <span className="text-xs font-semibold uppercase tracking-wide mr-1" style={FAINT}>
                Speed
              </span>
              {READ_SPEEDS.map((s) => {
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

            <button
              type="button"
              aria-pressed={showTranslations}
              onClick={() => setShowTranslations((v) => !v)}
              className="mk-focus inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border mk-hairline-strong"
              style={{
                background: showTranslations ? 'var(--mk-accent-soft)' : 'transparent',
                color: showTranslations ? 'var(--mk-accent)' : 'var(--mk-ink)',
              }}
            >
              {showTranslations ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
              {showTranslations ? 'Hide translations' : 'Show translations'}
            </button>
          </div>

          {(!speechSupported || audioError) && (
            <p className="text-sm rounded-xl p-3 border mk-hairline" style={{ color: 'var(--mk-warn)', background: 'var(--mk-surface)' }}>
              {audioError ?? 'Speech synthesis is not supported in this browser. Tap-a-word dictionary look-up and comprehension checks still work normally.'}
            </p>
          )}
        </section>

        {/* Passage + Tap-a-Word Dictionary Drawer */}
        <section aria-label="French passage and word dictionary" className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border-l-2 pl-4 py-1" style={{ borderColor: 'var(--mk-accent)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                Reading focus
              </p>
              <p className="text-sm leading-relaxed" style={MUTED}>
                {passage.readingTip}
              </p>
            </div>

            <div className="rounded-2xl border mk-hairline p-6 md:p-7 space-y-6" style={{ background: 'var(--mk-surface)' }}>
              <h2 className="font-display text-2xl">French text</h2>
              {passage.paragraphs.map((para) => (
                <div key={para.id} className="space-y-3">
                  {para.sentences.map((sentence) => {
                    const sentenceIndex = allSentences.findIndex((s) => s.id === sentence.id);
                    const isActive = activeSentenceId === sentence.id;
                    const tokens = tokenizeFrenchSentence(sentence.fr);
                    return (
                      <div
                        key={sentence.id}
                        aria-current={isActive ? 'true' : undefined}
                        className="rounded-xl border p-3.5 transition-colors"
                        style={{
                          borderColor: isActive ? 'var(--mk-accent)' : 'transparent',
                          background: isActive ? 'var(--mk-accent-soft)' : 'transparent',
                        }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-lg leading-relaxed flex-1">
                            <Fr>
                              {tokens.map((tok, ti) => {
                                if (tok.kind === 'punct' || !tok.lookupKey) {
                                  return <span key={`${sentence.id}-p-${ti}`}>{tok.text}</span>;
                                }
                                const isSelected =
                                  selectedWord?.lookupKey === tok.lookupKey &&
                                  selectedWord?.surface === tok.text;
                                return (
                                  <button
                                    key={`${sentence.id}-w-${ti}`}
                                    type="button"
                                    onClick={() => handleTapWord(tok.text, tok.lookupKey!)}
                                    aria-pressed={isSelected}
                                    className="mk-focus inline rounded px-0.5 transition-colors underline decoration-dotted underline-offset-4 hover:bg-[var(--mk-accent-soft)]"
                                    style={{
                                      background: isSelected ? 'var(--mk-accent-soft)' : undefined,
                                      color: isSelected ? 'var(--mk-accent)' : 'inherit',
                                      textDecorationColor: 'var(--mk-hairline-strong)',
                                    }}
                                  >
                                    {tok.text}
                                  </button>
                                );
                              })}
                            </Fr>
                          </p>

                          <button
                            type="button"
                            onClick={() => startPlayback(sentenceIndex, true)}
                            aria-label={`Read sentence ${sentenceIndex + 1} aloud`}
                            className="mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline"
                            style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
                          >
                            <Volume2 size={15} aria-hidden="true" />
                          </button>
                        </div>

                        {showTranslations && (
                          <p className="text-sm mt-2 leading-relaxed" style={MUTED}>
                            {sentence.en}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Tap-a-Word Dictionary Drawer / Panel */}
          <aside
            aria-label="Dictionary look-up"
            aria-live="polite"
            className="lg:col-span-4 lg:sticky lg:top-20 rounded-2xl border mk-hairline p-5 space-y-4"
            style={{ background: 'var(--mk-card)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg flex items-center gap-2">
                <BookOpen size={18} style={{ color: 'var(--mk-accent)' }} aria-hidden="true" />
                Word Look-up
              </h2>
              {selectedWord && (
                <button
                  type="button"
                  onClick={() => setSelectedWord(null)}
                  aria-label="Close dictionary look-up"
                  className="mk-focus inline-flex items-center justify-center w-8 h-8 rounded-full border mk-hairline"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </div>

            {!selectedWord ? (
              <p className="text-sm leading-relaxed" style={MUTED}>
                Tap or click any French word in the passage to see its gender or part of speech, English meaning, an
                example sentence, and audio pronunciation.
              </p>
            ) : selectedWord.entry ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-2xl font-display">
                      <Fr>{selectedWord.surface}</Fr>
                    </p>
                    {selectedWord.entry.lemma.toLowerCase() !== selectedWord.surface.toLowerCase() && (
                      <p className="text-xs" style={FAINT}>
                        Base form: <Fr className="font-semibold">{selectedWord.entry.lemma}</Fr>
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePronounce(selectedWord.surface)}
                    aria-label={`Pronounce ${selectedWord.surface}`}
                    className="mk-cta mk-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0"
                  >
                    <Volume2 size={14} aria-hidden="true" />
                    Hear word
                  </button>
                </div>

                <div>
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold"
                    style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                  >
                    {selectedWord.entry.pos}
                  </span>
                </div>

                <p className="text-base font-semibold leading-snug">
                  {selectedWord.entry.en}
                </p>

                {selectedWord.entry.note && (
                  <p className="text-xs leading-relaxed rounded-lg p-2.5 border mk-hairline" style={{ background: 'var(--mk-surface)', ...MUTED }}>
                    {selectedWord.entry.note}
                  </p>
                )}

                <div className="pt-3 border-t mk-hairline space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                      Example
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePronounce(selectedWord.entry!.exampleFr)}
                      aria-label="Hear example sentence"
                      className="mk-link mk-focus inline-flex items-center gap-1 text-xs font-semibold"
                    >
                      <Volume2 size={13} aria-hidden="true" />
                      Listen
                    </button>
                  </div>
                  <p className="text-sm font-medium">
                    <Fr>{selectedWord.entry.exampleFr}</Fr>
                  </p>
                  <p className="text-xs" style={MUTED}>
                    {selectedWord.entry.exampleEn}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xl font-display">
                  <Fr>{selectedWord.surface}</Fr>
                </p>
                <p className="text-sm" style={MUTED}>
                  Tap Hear word to listen to its pronunciation.
                </p>
                <button
                  type="button"
                  onClick={() => handlePronounce(selectedWord.surface)}
                  className="mk-cta mk-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                >
                  <Volume2 size={14} aria-hidden="true" />
                  Hear word
                </button>
              </div>
            )}
          </aside>
        </section>

        {/* Key Vocabulary Summary */}
        <section>
          <h2 className="font-display text-2xl mb-4">Key vocabulary from this passage</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {glossaryEntries.slice(0, 9).map(({ key, entry }) => (
              <li
                key={key}
                className="rounded-xl border mk-hairline p-4 flex items-start justify-between gap-3"
                style={{ background: 'var(--mk-surface)' }}
              >
                <button
                  type="button"
                  onClick={() => handleTapWord(entry.lemma, key)}
                  className="mk-focus text-left flex-1 rounded"
                >
                  <p className="font-semibold text-base mk-link">
                    <Fr>{entry.lemma}</Fr>
                  </p>
                  <p className="text-xs mb-1" style={{ color: 'var(--mk-accent)' }}>
                    {entry.pos}
                  </p>
                  <p className="text-sm" style={MUTED}>
                    {entry.en}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => handlePronounce(entry.lemma)}
                  aria-label={`Pronounce ${entry.lemma}`}
                  className="mk-focus shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full border mk-hairline"
                  style={{ background: 'var(--mk-card)' }}
                >
                  <Volume2 size={14} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* 3 Comprehension Check Questions */}
        <section aria-label="Comprehension check">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-2xl">Comprehension check</h2>
            {answeredCount > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold" style={{ color: 'var(--mk-accent)' }}>
                  Score: {correctCount} / {passage.questions.length}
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
            {passage.questions.map((q, qi) => {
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
          heading="Practise speaking about this topic"
          body="Answer real French speaking prompts out loud and get instant feedback on your response. Free to start."
          button="Start practising free"
          cta="reading_page_start"
          to="/learn"
        />

        <section>
          <h2 className="font-display text-2xl mb-4">Keep reading</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedPassages.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={readingPath(rel.slug)}
                title={rel.title}
                sub={`${rel.level} · ${rel.category} · ${rel.readTimeLabel}`}
              />
            ))}
            <LinkCard
              href={READING_HUB_PATH}
              title={`All ${READING_PASSAGES.length} graded readers`}
              sub="Browse A1, A2, and B1 French stories and articles"
            />
            <LinkCard
              href="/listening"
              title="Listening Library"
              sub="Graded French audio dialogues and stories"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function ReadingNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Reading passage not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no passage at that address. Every graded reader is listed in the{' '}
          <a href={READING_HUB_PATH} className="mk-link">
            Reading Room
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
