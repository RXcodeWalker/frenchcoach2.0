import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  GENDER_META,
  getVocabTopic,
  HUB_PATH,
  searchVocabWords,
  TOTAL_VOCAB_WORDS,
  VOCAB_TOPICS,
  WORD_GENDERS,
  WORDS_HUB_SEO,
  wordTopicPath,
  type WordGender,
} from '../../../data/reference/words';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { speakFrenchText, stopFrenchAudio } from './audio';
import {
  GUEST_MASTERY_SUMMARY,
  readKnownWordIds,
  readLocalMasterySummary,
  toggleKnownWordId,
  type LocalMasterySummary,
} from './mastery';
import { WordCard } from './WordCard';

type MasteryFilter = 'all' | 'known' | 'learning';

const MAX_HUB_RESULTS = 36;

export function WordsHub() {
  const [query, setQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<WordGender | 'all'>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [knownIds, setKnownIds] = useState<Set<string>>(() => new Set());
  const [mastery, setMastery] = useState<LocalMasterySummary>(GUEST_MASTERY_SUMMARY);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [showAllMatches, setShowAllMatches] = useState(false);

  useEffect(() => {
    setKnownIds(readKnownWordIds());
    setMastery(readLocalMasterySummary());
    return () => {
      stopFrenchAudio();
    };
  }, []);

  const handleSpeak = useCallback((audioId: string, text: string) => {
    setActiveAudioId(audioId);
    void speakFrenchText(text).finally(() => {
      setActiveAudioId((current) => (current === audioId ? null : current));
    });
  }, []);

  const handleToggleKnown = useCallback((wordId: string) => {
    setKnownIds(toggleKnownWordId(wordId));
  }, []);

  const hasActiveFilter = query.trim().length > 0 || genderFilter !== 'all' || masteryFilter !== 'all';

  const matchingWords = useMemo(() => {
    if (!hasActiveFilter) return [];
    const base = searchVocabWords(query, { gender: genderFilter });
    if (masteryFilter === 'all') return base;
    return base.filter(({ word }) => (masteryFilter === 'known' ? knownIds.has(word.id) : !knownIds.has(word.id)));
  }, [hasActiveFilter, query, genderFilter, masteryFilter, knownIds]);

  const matchingTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return VOCAB_TOPICS;
    return VOCAB_TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.frTitle.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q),
    );
  }, [query]);

  const visibleMatches = showAllMatches ? matchingWords : matchingWords.slice(0, MAX_HUB_RESULTS);

  return (
    <MarketingLayout
      route={HUB_PATH}
      seo={WORDS_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Vocabulary Atlas' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>French reference · Vocabulary Atlas</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French Vocabulary Atlas
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {TOTAL_VOCAB_WORDS} hand-curated French words across {VOCAB_TOPICS.length} everyday IGCSE themes. Every
            entry includes gender and article, IPA and pronunciation hints, French audio, an example sentence, and
            speaking questions to practise out loud.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                Topics &amp; words
              </p>
              <p className="font-display text-xl mt-1">
                {VOCAB_TOPICS.length} topics · {TOTAL_VOCAB_WORDS} words
              </p>
            </div>
            <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                Your mastery
              </p>
              <p className="font-display text-xl mt-1" style={mastery.isTracked ? { color: 'var(--mk-good)' } : undefined}>
                {mastery.label}
              </p>
            </div>
            <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                Known in Atlas
              </p>
              <p className="font-display text-xl mt-1">
                {knownIds.size} / {TOTAL_VOCAB_WORDS} words
              </p>
            </div>
          </div>
        </header>

        <section aria-label="Search and filter vocabulary" className="mk-card rounded-2xl p-5 md:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl flex items-center gap-2">
              <Search className="w-5 h-5" style={{ color: 'var(--mk-accent)' }} aria-hidden="true" />
              <span>Search words across all {VOCAB_TOPICS.length} topics</span>
            </h2>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setGenderFilter('all');
                  setMasteryFilter('all');
                  setShowAllMatches(false);
                }}
                className="mk-focus inline-flex items-center gap-1 text-xs font-semibold mk-link min-h-[36px] px-2 rounded"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          <div className="relative">
            <label htmlFor="words-hub-search" className="sr-only">
              Search French or English vocabulary
            </label>
            <input
              id="words-hub-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowAllMatches(false);
              }}
              placeholder="Search French word, English meaning, or example (e.g. gare, environment, because)…"
              className="mk-focus w-full rounded-xl border mk-hairline-strong px-4 py-3 text-base"
              style={{ background: 'var(--mk-bg)', color: 'var(--mk-ink)' }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by gender or part of speech">
            <button
              type="button"
              onClick={() => setGenderFilter('all')}
              aria-pressed={genderFilter === 'all'}
              className="mk-focus rounded-lg border px-3 min-h-[40px] text-xs font-semibold transition-colors"
              style={
                genderFilter === 'all'
                  ? { background: 'var(--mk-accent-strong)', color: 'var(--mk-accent-ink)', borderColor: 'var(--mk-accent-strong)' }
                  : { background: 'var(--mk-surface)', color: 'var(--mk-ink-muted)', borderColor: 'var(--mk-hairline-strong)' }
              }
            >
              All types
            </button>
            {WORD_GENDERS.map((g) => {
              const active = genderFilter === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenderFilter(g)}
                  aria-pressed={active}
                  title={GENDER_META[g].label}
                  className="mk-focus rounded-lg border px-3 min-h-[40px] text-xs font-semibold transition-colors"
                  style={
                    active
                      ? { background: 'var(--mk-accent-strong)', color: 'var(--mk-accent-ink)', borderColor: 'var(--mk-accent-strong)' }
                      : { background: 'var(--mk-surface)', color: 'var(--mk-ink-muted)', borderColor: 'var(--mk-hairline-strong)' }
                  }
                >
                  {GENDER_META[g].short} · {GENDER_META[g].label.split(' ')[0]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by mastery">
            {(
              [
                ['all', 'All mastery'],
                ['learning', 'To learn'],
                ['known', 'Known'],
              ] as const
            ).map(([value, label]) => {
              const active = masteryFilter === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMasteryFilter(value)}
                  aria-pressed={active}
                  className="mk-focus rounded-lg border px-3 min-h-[36px] text-xs font-medium transition-colors"
                  style={
                    active
                      ? { background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)', borderColor: 'var(--mk-accent)' }
                      : { background: 'transparent', color: 'var(--mk-ink-muted)', borderColor: 'var(--mk-hairline)' }
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>

        {hasActiveFilter && (
          <section aria-live="polite" className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl">
                Matching words ({matchingWords.length})
              </h2>
              <p className="text-sm" style={MUTED}>
                Click any topic link to open the full topic sheet.
              </p>
            </div>

            {matchingWords.length === 0 ? (
              <div className="rounded-2xl border mk-hairline p-8 text-center" style={{ background: 'var(--mk-surface)' }}>
                <p className="text-base font-medium mb-1">No matching words found</p>
                <p className="text-sm" style={MUTED}>
                  Try clearing your gender or mastery filter, or search in English or French without accents.
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-5 md:grid-cols-2">
                  {visibleMatches.map(({ topic, word }) => (
                    <WordCard
                      key={word.id}
                      word={word}
                      topic={getVocabTopic(topic.slug)}
                      showTopicLink
                      isKnown={knownIds.has(word.id)}
                      topicMastery={mastery}
                      activeAudioId={activeAudioId}
                      onSpeak={handleSpeak}
                      onToggleKnown={handleToggleKnown}
                    />
                  ))}
                </div>
                {matchingWords.length > MAX_HUB_RESULTS && !showAllMatches && (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setShowAllMatches(true)}
                      className="mk-cta-secondary mk-focus rounded-xl border mk-hairline-strong px-5 min-h-[44px] text-sm font-semibold"
                    >
                      Show all {matchingWords.length} matching words
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        <section className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl flex items-center gap-2">
              <BookOpen className="w-5 h-5" style={{ color: 'var(--mk-accent)' }} aria-hidden="true" />
              <span>Browse by topic ({matchingTopics.length})</span>
            </h2>
            <p className="text-sm" style={MUTED}>
              24 core words per topic · aligned to IGCSE themes
            </p>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {matchingTopics.map((topic) => {
              const knownInTopic = topic.words.filter((w) => knownIds.has(w.id)).length;
              const pct = Math.round((knownInTopic / topic.words.length) * 100);
              return (
                <li key={topic.slug}>
                  <a
                    href={wordTopicPath(topic.slug)}
                    className="mk-focus mk-card block rounded-2xl p-5 transition-colors h-full"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                          {topic.igcseArea}
                        </p>
                        <h3 className="font-display text-xl mk-link">{topic.title}</h3>
                        <p className="text-sm font-medium mt-0.5" style={MUTED}>
                          <Fr>{topic.frTitle}</Fr>
                        </p>
                      </div>
                      <span className="mk-chip rounded-lg px-2.5 py-1 text-xs font-semibold shrink-0">
                        {topic.words.length} words
                      </span>
                    </div>
                    <p className="text-sm mt-3 leading-relaxed" style={MUTED}>
                      {topic.description}
                    </p>
                    <div className="mt-4 pt-3 border-t mk-hairline flex items-center justify-between gap-3 text-xs" style={FAINT}>
                      <span>
                        {knownInTopic} / {topic.words.length} marked known
                      </span>
                      <span>{pct}%</span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl mb-4">Also in the IGCSE speaking guide</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href="/igcse-french-speaking/topics"
              title="16 speaking topics & model answers"
              sub="See how words like these fit into full Band-5 answers"
            />
            <LinkCard
              href="/igcse-french-speaking"
              title="IGCSE French speaking exam guide"
              sub="How Paper 3 role plays and topic conversations are marked"
            />
          </div>
        </section>

        <PracticePanel
          heading="Put these words into spoken sentences"
          body="Practise answering IGCSE-style speaking questions out loud and get instant feedback on your French. Free to start, no card needed."
          button="Start practising free"
          cta="words_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
