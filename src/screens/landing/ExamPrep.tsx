import { ArrowRight, BookOpen, Clock, Sparkles } from 'lucide-react';
import { Section } from '../../components/marketing/Section';
import { Reveal } from '../../components/marketing/Reveal';
import { IGCSE_PATH, ROLEPLAY_HUB_PATH, TOPICS_HUB_PATH } from '../../data/seo/pathConstants';
import { SectionHeading } from './SectionHeading';
import { GuideLinks } from './GuideLinks';

// Paper 3's structure and mark split (0520/03 Teacher's Notes; the same
// numbers live in src/domain/igcse/rubric.ts).
const PARTS = [
  {
    title: 'Role play',
    subtotal: '10 marks',
    cue: '5 tasks · 10-min prep',
    detail: 'Five tasks in an everyday situation, after a 10-minute prep.',
    href: ROLEPLAY_HUB_PATH,
    linkLabel: 'Role-play examples',
  },
  {
    title: 'Topic conversation 1',
    subtotal: 'Part 2',
    cue: 'Follow-up questions',
    detail: 'A conversation on one topic, with follow-up questions.',
  },
  {
    title: 'Topic conversation 2',
    subtotal: 'Part 3',
    cue: '30 marks across both topics',
    detail: 'A second topic, so you show your range.',
    href: TOPICS_HUB_PATH,
    linkLabel: 'Topics & model answers',
  },
];

// The three 0520/03 criteria (totalling 40 marks across Paper 3).
const CRITERIA_TOTALS = [
  { label: 'Role play', marks: '10 marks' },
  { label: 'Communication', marks: '15 marks' },
  { label: 'Quality of language', marks: '15 marks' },
];

// The sample report mirrors ExamResults: a /40 total and the three criteria.
const SAMPLE = [
  { label: 'Role play', detail: '5 everyday tasks', mark: 8, max: 10 },
  { label: 'Communication', detail: 'Across both topics', mark: 11, max: 15 },
  { label: 'Quality of language', detail: 'Across both topics', mark: 10, max: 15 },
];

function SampleReport() {
  const total = SAMPLE.reduce((sum, row) => sum + row.mark, 0);
  return (
    <figure className="mk-card rounded-3xl p-6 sm:p-7 m-0" aria-label={`Sample mock exam report: ${total} out of 40`}>
      <div className="flex items-center justify-between gap-3 mb-5">
        <span className="mk-chip text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full">
          Sample report
        </span>
        <span className="text-xs font-medium tabular-nums" style={{ color: 'var(--mk-ink-faint)' }}>
          Paper 3 · 0520/03
        </span>
      </div>

      <div className="flex items-end justify-between gap-4 pb-5 border-b mk-hairline">
        <div>
          <p className="text-lg font-semibold leading-snug">Mock exam</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--mk-ink-muted)' }}>
            Role play + 2 topic conversations
          </p>
        </div>
        <p className="font-display text-5xl leading-none tabular-nums">
          {total}
          <span className="text-lg font-normal" style={{ color: 'var(--mk-ink-faint)' }}>
            /40
          </span>
        </p>
      </div>

      <dl className="space-y-4 mt-5">
        {SAMPLE.map((row) => (
          <div key={row.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm mb-1.5">
              <dt className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium" style={{ color: 'var(--mk-ink)' }}>
                  {row.label}
                </span>
                <span className="text-xs hidden sm:inline" style={{ color: 'var(--mk-ink-faint)' }}>
                  {row.detail}
                </span>
              </dt>
              <dd className="font-semibold tabular-nums shrink-0">
                {row.mark}
                <span style={{ color: 'var(--mk-ink-faint)' }}>/{row.max}</span>
              </dd>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--mk-hairline)' }} aria-hidden="true">
              <div
                className="h-full rounded-full"
                style={{ width: `${(row.mark / row.max) * 100}%`, background: 'var(--mk-accent-strong)' }}
              />
            </div>
          </div>
        ))}
      </dl>

      <div className="mt-6 rounded-2xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
        <div className="flex items-center gap-2 mb-2">
          <span
            aria-hidden="true"
            className="mk-icon-tile w-6 h-6 rounded-lg inline-flex items-center justify-center shrink-0"
          >
            <Sparkles size={13} />
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
            From your report
          </p>
        </div>
        <p className="text-sm leading-relaxed">
          Quality of language: say <span className="mk-mark-good" lang="fr">je suis allé</span>, not{' '}
          <span className="mk-mark-bad" lang="fr">j’ai allé</span>.
        </p>
        <p className="text-xs mt-1.5" style={{ color: 'var(--mk-ink-muted)' }}>
          Aller takes être in the past tense.
        </p>
      </div>
    </figure>
  );
}

export function ExamPrep() {
  return (
    <Section id="exam">
      <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-14 items-start">
        <Reveal>
          <SectionHeading
            eyebrow="The exam"
            title="Built around Cambridge IGCSE French speaking."
            intro="Paper 3 is worth 40 marks. Full mock exams follow the same format and are marked against the Cambridge 0520 speaking criteria, so you know which part to work on next."
          />

          <div className="mk-card rounded-2xl overflow-hidden -mt-4">
            <ol className="divide-y mk-hairline">
              {PARTS.map((part, i) => (
                <li key={part.title} className="p-4 sm:px-5 sm:py-4 flex gap-3.5 items-start">
                  <span
                    className="font-display text-lg w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-[15px]">{part.title}</p>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[11px] font-medium inline-flex items-center gap-1"
                          style={{ color: 'var(--mk-ink-faint)' }}
                        >
                          {i === 0 && <Clock size={11} aria-hidden="true" />}
                          {part.cue}
                        </span>
                        <span className="mk-chip text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums">
                          {part.subtotal}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
                      {part.detail}
                    </p>
                    {part.href && part.linkLabel && (
                      <a
                        href={part.href}
                        className="mk-link mk-focus inline-flex items-center gap-1 text-xs font-semibold mt-2 rounded-md py-0.5"
                      >
                        {part.linkLabel}
                        <ArrowRight size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="border-t mk-hairline px-4 py-3.5 sm:px-5" style={{ background: 'var(--mk-surface)' }}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {CRITERIA_TOTALS.map((item) => (
                  <div key={item.label} className="flex sm:flex-col justify-between sm:justify-start gap-1">
                    <span className="text-xs font-medium" style={{ color: 'var(--mk-ink-muted)' }}>
                      {item.label}
                    </span>
                    <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--mk-ink)' }}>
                      {item.marks}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <a
              href={IGCSE_PATH}
              className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 rounded-full border mk-hairline-strong px-3.5 py-2 min-h-[44px] text-xs font-semibold"
            >
              <BookOpen size={13} aria-hidden="true" />
              0520 exam guide
            </a>
            <a
              href={ROLEPLAY_HUB_PATH}
              className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 rounded-full border mk-hairline-strong px-3.5 py-2 min-h-[44px] text-xs font-semibold"
            >
              Role-play examples
              <ArrowRight size={13} aria-hidden="true" />
            </a>
            <a
              href={TOPICS_HUB_PATH}
              className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 rounded-full border mk-hairline-strong px-3.5 py-2 min-h-[44px] text-xs font-semibold"
            >
              Topics &amp; model answers
              <ArrowRight size={13} aria-hidden="true" />
            </a>
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <SampleReport />
        </Reveal>
      </div>

      <Reveal>
        <GuideLinks />
      </Reveal>
    </Section>
  );
}
