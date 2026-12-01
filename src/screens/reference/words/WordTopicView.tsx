import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  GENDER_META,
  getSeoForPath,
  getVocabTopic,
  HUB_PATH,
  searchVocabWords,
  WORD_GENDERS,
  wordTopicPath,
  type VocabTopic,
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

export function WordTopicView({ slug }: { slug: string }) {
  const topic: VocabTopic | undefined = getVocabTopic(slug);
  if (!topic) return <WordTopicNotFound />;
  return <WordTopicLoaded topic={topic} />;
}

function WordTopicLoaded({ topic }: { topic: VocabTopic }) {
  const path = wordTopicPath(topic.slug);
  const [query, setQuery] = useState('');
  const [genderFilter, setGenderFilter] = useState<WordGender | 'all'>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [knownIds, setKnownIds] = useState<Set<string>>(() => new Set());
  const [mastery, setMastery] = useState<LocalMasterySummary>(GUEST_MASTERY_SUMMARY);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);

  useEffect(() => {
    setKnownIds(readKnownWordIds());
    setMastery(readLocalMasterySummary(topic.learnKey));
    return () => {
      stopFrenchAudio();
    };
  }, [topic.learnKey]);

  const handleSpeak = useCallback((audioId: string, text: string) => {
    setActiveAudioId(audioId);
    void speakFrenchText(text).finally(() => {
      setActiveAudioId((current) => (current === audioId ? null : current));
    });
  }, []);

  const handleToggleKnown = useCallback((wordId: string) => {
    setKnownIds(toggleKnownWordId(wordId));
  }, []);

  const genderCounts = useMemo(() => {
    const counts: Record<WordGender, number> = {
      m: 0,
      f: 0,
      mpl: 0,
      fpl: 0,
      inv: 0,
      verb: 0,
      adj: 0,
    };
    for (const w of topic.words) counts[w.gender] += 1;
    return counts;
  }, [topic.words]);

  const filteredWords = useMemo(() => {
    const base = searchVocabWords(query, { topicSlug: topic.slug, gender: genderFilter }).map((m) => m.word);
    if (masteryFilter === 'all') return base;
    return base.filter((w) => (masteryFilter === 'known' ? knownIds.has(w.id) : !knownIds.has(w.id)));
  }, [query, topic.slug, genderFilter, masteryFilter, knownIds]);

  const knownInTopic = useMemo(
    () => topic.words.filter((w) => knownIds.has(w.id)).length,
    [topic.words, knownIds],
  );
  const knownPct = Math.round((knownInTopic / topic.words.length) * 100);

  const relatedTopics = topic.related
    .map((relSlug) => getVocabTopic(relSlug))
    .filter((item): item is VocabTopic => item !== undefined);

  const hasFilter = query.trim().length > 0 || genderFilter !== 'all' || masteryFilter !== 'all';

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Vocabulary Atlas', href: HUB_PATH },
        { label: topic.title },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>Vocabulary Atlas · {topic.igcseArea}</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-3">
            {topic.title}: French vocabulary
          </h1>
          <p className="text-xl font-medium mb-4" style={{ color: 'var(--mk-accent)' }}>
            <Fr>{topic.frTitle}</Fr>
          </p>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {topic.intro}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                Your mastery (Learn progress)
              </p>
              <p className="font-display text-lg mt-1" style={mastery.isTracked ? { color: 'var(--mk-good)' } : undefined}>
                {mastery.label}
              </p>
            </div>
            <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                  Known words in this topic
                </p>
                <span className="text-xs font-semibold" style={MUTED}>
                  {knownInTopic} / {topic.words.length} ({knownPct}%)
                </span>
              </div>
              <div
                className="mt-2.5 h-2 rounded-full overflow-hidden"
                style={{ background: 'var(--mk-hairline)' }}
                role="progressbar"
                aria-valuenow={knownInTopic}
                aria-valuemin={0}
                aria-valuemax={topic.words.length}
                aria-label="Known words progress"
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${knownPct}%`, background: 'var(--mk-good)' }}
                />
              </div>
            </div>
          </div>
        </header>

        <section aria-label="Filter topic vocabulary" className="mk-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl flex items-center gap-2">
              <Search className="w-5 h-5" style={{ color: 'var(--mk-accent)' }} aria-hidden="true" />
              <span>Filter {topic.words.length} words</span>
            </h2>
            {hasFilter && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setGenderFilter('all');
                  setMasteryFilter('all');
                }}
                className="mk-focus inline-flex items-center gap-1 text-xs font-semibold mk-link min-h-[36px] px-2 rounded"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div>
            <label htmlFor="topic-word-search" className="sr-only">
              Search words in {topic.title}
            </label>
            <input
              id="topic-word-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search in ${topic.title} (French, English, or example)…`}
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
              All ({topic.words.length})
            </button>
            {WORD_GENDERS.filter((g) => genderCounts[g] > 0).map((g) => {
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
                  {GENDER_META[g].short} ({genderCounts[g]})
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

        <section aria-live="polite" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl">
              Word cards ({filteredWords.length})
            </h2>
            <p className="text-sm" style={MUTED}>
              Tap Listen for French pronunciation or Mark as known to track your study progress.
            </p>
          </div>

          {filteredWords.length === 0 ? (
            <div className="rounded-2xl border mk-hairline p-8 text-center" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-base font-medium mb-1">No words match your current filter</p>
              <p className="text-sm" style={MUTED}>
                Reset your search or gender filter to see all {topic.words.length} words in {topic.title}.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredWords.map((word) => (
                <WordCard
                  key={word.id}
                  word={word}
                  isKnown={knownIds.has(word.id)}
                  topicMastery={mastery}
                  activeAudioId={activeAudioId}
                  onSpeak={handleSpeak}
                  onToggleKnown={handleToggleKnown}
                />
              ))}
            </div>
          )}
        </section>

        <PracticePanel
          heading={`Practise “${topic.title}” out loud`}
          body="Answer spoken questions on this topic and get clear feedback on your grammar, vocabulary, and pronunciation. Free to start, no card needed."
          button="Start practising free"
          cta="words_page_start"
          to={`/learn?topic=${encodeURIComponent(topic.learnKey)}`}
        />

        <section>
          <h2 className="font-display text-2xl mb-4">Related vocabulary topics</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedTopics.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={wordTopicPath(rel.slug)}
                title={rel.title}
                sub={`${rel.frTitle} · ${rel.words.length} words`}
              />
            ))}
            <LinkCard href={HUB_PATH} title="All 16 vocabulary topics" sub="Back to the Vocabulary Atlas" />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function WordTopicNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Vocabulary topic not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no vocabulary topic at that address. Browse all 16 topics in the{' '}
          <a href={HUB_PATH} className="mk-link">
            Vocabulary Atlas
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
