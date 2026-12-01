import { useState } from 'react';
import { BookOpenText, Sparkles } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  READING_HUB_PATH,
  READING_HUB_SEO,
  READING_PASSAGES,
  readingPath,
  type CefrLevel,
  type ReadingCategory,
} from '../../../data/reference/reading';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

const LEVELS: readonly ('all' | CefrLevel)[] = ['all', 'A1', 'A2', 'B1'];
const CATEGORIES: readonly ('all' | ReadingCategory)[] = ['all', 'Story', 'Culture', 'Everyday Life'];

const LEVEL_LABEL: Readonly<Record<CefrLevel, string>> = {
  A1: 'A1 · Beginner',
  A2: 'A2 · Elementary',
  B1: 'B1 · Intermediate',
};

export function ReadingHub() {
  const [levelFilter, setLevelFilter] = useState<'all' | CefrLevel>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ReadingCategory>('all');

  const filtered = READING_PASSAGES.filter((p) => {
    if (levelFilter !== 'all' && p.level !== levelFilter) return false;
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    return true;
  });

  return (
    <MarketingLayout
      route={READING_HUB_PATH}
      seo={READING_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Reading Room' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>Reading Room · A1 to B1</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French Reading Room
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {READING_PASSAGES.length} graded French stories and cultural articles from A1 to B1. Tap any French
            word for an instant dictionary look-up with gender, meaning, example, and pronunciation, or listen in
            read-aloud mode sentence by sentence.
          </p>
        </header>

        <section aria-label="Filter passages" className="rounded-2xl border mk-hairline p-5 space-y-4" style={{ background: 'var(--mk-surface)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by CEFR level">
              {LEVELS.map((lvl) => {
                const active = levelFilter === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setLevelFilter(lvl)}
                    className="mk-focus px-3.5 py-2 rounded-full text-sm font-semibold border transition-colors"
                    style={{
                      borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
                      background: active ? 'var(--mk-accent-soft)' : 'transparent',
                      color: active ? 'var(--mk-accent)' : 'var(--mk-ink)',
                    }}
                  >
                    {lvl === 'all' ? 'All levels' : LEVEL_LABEL[lvl]}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
              {CATEGORIES.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(cat)}
                    className="mk-focus px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                    style={{
                      borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline)',
                      background: active ? 'var(--mk-accent-soft)' : 'transparent',
                      color: active ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                    }}
                  >
                    {cat === 'all' ? 'All topics' : cat}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs" style={FAINT}>
            Showing {filtered.length} of {READING_PASSAGES.length} graded readers.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl mb-5">Choose a graded reader</h2>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border mk-hairline p-8 text-center" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-base mb-3" style={MUTED}>
                No passages match this combination of level and topic.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLevelFilter('all');
                  setCategoryFilter('all');
                }}
                className="mk-cta mk-focus px-4 py-2 rounded-full text-sm font-semibold"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {filtered.map((passage) => {
                const sentenceCount = passage.paragraphs.reduce((acc, p) => acc + p.sentences.length, 0);
                return (
                  <li key={passage.slug}>
                    <a
                      href={readingPath(passage.slug)}
                      className="mk-focus flex flex-col justify-between h-full rounded-2xl border mk-hairline p-5 transition-colors"
                      style={{ background: 'var(--mk-card)' }}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                            style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                          >
                            {passage.level}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs" style={FAINT}>
                            <BookOpenText size={14} aria-hidden="true" />
                            {passage.category} · {passage.readTimeLabel}
                          </span>
                        </div>

                        <h3 className="text-lg font-semibold mk-link leading-snug mb-1">
                          {passage.title}
                        </h3>
                        <p className="text-sm font-medium mb-2" style={{ color: 'var(--mk-accent)' }}>
                          <Fr>{passage.frTitle}</Fr>
                        </p>
                        <p className="text-sm leading-relaxed" style={MUTED}>
                          {passage.summary}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t mk-hairline flex items-center justify-between text-xs" style={FAINT}>
                        <span>{passage.topic}</span>
                        <span className="inline-flex items-center gap-1">
                          <Sparkles size={13} aria-hidden="true" />
                          {sentenceCount} sentences · {passage.questions.length} checks
                        </span>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border mk-hairline p-6" style={{ background: 'var(--mk-surface)' }}>
          <h2 className="font-display text-2xl mb-3">How the Reading Room works</h2>
          <ol className="space-y-2.5 text-base leading-relaxed list-decimal pl-5" style={MUTED}>
            <li>
              <strong style={{ color: 'var(--mk-ink)' }}>Read in French first.</strong> Keep sentence translations
              hidden on your first pass to build real reading stamina.
            </li>
            <li>
              <strong style={{ color: 'var(--mk-ink)' }}>Tap any word you are unsure of.</strong> Every word opens a
              dictionary card with part of speech, gender, example, and audio pronunciation.
            </li>
            <li>
              <strong style={{ color: 'var(--mk-ink)' }}>Listen in read-aloud mode.</strong> Play the entire passage
              or a single sentence to connect spelling with natural French rhythm. Want audio-first practice? Visit the{' '}
              <a href="/listening" className="mk-link">
                Listening Library
              </a>
              .
            </li>
          </ol>
        </section>

        <PracticePanel
          heading="Turn what you read into spoken French"
          body="Practise answering questions out loud on everyday topics and get instant feedback. Free to start."
          button="Start practising free"
          cta="reading_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
