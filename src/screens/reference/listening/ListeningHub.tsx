import { useState } from 'react';
import { Headphones, MessageSquare, BookOpen } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  LISTENING_HUB_PATH,
  LISTENING_HUB_SEO,
  LISTENING_TRACKS,
  listeningPath,
  type CefrLevel,
  type ListeningFormat,
} from '../../../data/reference/listening';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

const LEVELS: readonly ('all' | CefrLevel)[] = ['all', 'A1', 'A2', 'B1'];
const FORMATS: readonly { id: 'all' | ListeningFormat; label: string }[] = [
  { id: 'all', label: 'All formats' },
  { id: 'dialogue', label: 'Dialogues' },
  { id: 'story', label: 'Stories' },
];

const LEVEL_LABEL: Readonly<Record<CefrLevel, string>> = {
  A1: 'A1 · Beginner',
  A2: 'A2 · Elementary',
  B1: 'B1 · Intermediate',
};

export function ListeningHub() {
  const [levelFilter, setLevelFilter] = useState<'all' | CefrLevel>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | ListeningFormat>('all');

  const filtered = LISTENING_TRACKS.filter((t) => {
    if (levelFilter !== 'all' && t.level !== levelFilter) return false;
    if (formatFilter !== 'all' && t.format !== formatFilter) return false;
    return true;
  });

  return (
    <MarketingLayout
      route={LISTENING_HUB_PATH}
      seo={LISTENING_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Listening Library' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>Listening Library · A1 to B1</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French Listening Library
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {LISTENING_TRACKS.length} graded French dialogues and audio stories from A1 to B1. Listen at your own
            pace with adjustable playback speed, toggleable French transcripts and English glosses, and instant
            comprehension checks.
          </p>
        </header>

        <section aria-label="Filter tracks" className="rounded-2xl border mk-hairline p-5 space-y-4" style={{ background: 'var(--mk-surface)' }}>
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

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by format">
              {FORMATS.map((fmt) => {
                const active = formatFilter === fmt.id;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFormatFilter(fmt.id)}
                    className="mk-focus px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                    style={{
                      borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline)',
                      background: active ? 'var(--mk-accent-soft)' : 'transparent',
                      color: active ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                    }}
                  >
                    {fmt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs" style={FAINT}>
            Showing {filtered.length} of {LISTENING_TRACKS.length} audio tracks.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl mb-5">Choose an audio track</h2>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border mk-hairline p-8 text-center" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-base mb-3" style={MUTED}>
                No tracks match this combination of level and format.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLevelFilter('all');
                  setFormatFilter('all');
                }}
                className="mk-cta mk-focus px-4 py-2 rounded-full text-sm font-semibold"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {filtered.map((track) => (
                <li key={track.slug}>
                  <a
                    href={listeningPath(track.slug)}
                    className="mk-focus flex flex-col justify-between h-full rounded-2xl border mk-hairline p-5 transition-colors"
                    style={{ background: 'var(--mk-card)' }}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                          style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                        >
                          {track.level}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs" style={FAINT}>
                          {track.format === 'dialogue' ? (
                            <MessageSquare size={14} aria-hidden="true" />
                          ) : (
                            <BookOpen size={14} aria-hidden="true" />
                          )}
                          {track.format === 'dialogue' ? 'Dialogue' : 'Story'} · {track.durationLabel}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold mk-link leading-snug mb-1">
                        {track.title}
                      </h3>
                      <p className="text-sm font-medium mb-2" style={{ color: 'var(--mk-accent)' }}>
                        <Fr>{track.frTitle}</Fr>
                      </p>
                      <p className="text-sm leading-relaxed" style={MUTED}>
                        {track.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t mk-hairline flex items-center justify-between text-xs" style={FAINT}>
                      <span>{track.topic}</span>
                      <span className="inline-flex items-center gap-1">
                        <Headphones size={13} aria-hidden="true" />
                        {track.lines.length} lines · {track.questions.length} questions
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border mk-hairline p-6" style={{ background: 'var(--mk-surface)' }}>
          <h2 className="font-display text-2xl mb-3">How to practise listening effectively</h2>
          <ol className="space-y-2.5 text-base leading-relaxed list-decimal pl-5" style={MUTED}>
            <li>
              <strong style={{ color: 'var(--mk-ink)' }}>Listen first with the transcript hidden.</strong> Aim for the
              general gist before checking individual words.
            </li>
            <li>
              <strong style={{ color: 'var(--mk-ink)' }}>Adjust the speed.</strong> Start at 0.75x or 0.9x if the
              French feels quick, then replay at 1.0x or 1.2x.
            </li>
            <li>
              <strong style={{ color: 'var(--mk-ink)' }}>Check comprehension and shadow.</strong> Answer the
              questions, reveal the French transcript, and repeat key phrases out loud. Looking for text-based
              practice? Visit the{' '}
              <a href="/reading" className="mk-link">
                Reading Room
              </a>
              .
            </li>
          </ol>
        </section>

        <PracticePanel
          heading="Ready to speak French yourself?"
          body="Practise answering questions out loud and get immediate feedback on grammar, vocabulary, and pronunciation."
          button="Start practising free"
          cta="listening_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
