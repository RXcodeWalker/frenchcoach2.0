import type { ReactNode } from 'react';
import { ArrowDown, ArrowRight, Check, Mic } from 'lucide-react';
import { Section } from '../../components/marketing/Section';
import { Reveal } from '../../components/marketing/Reveal';
import { startPractisingFree } from '../../components/marketing/startPractisingFree';
import { SectionHeading } from './SectionHeading';

// Real Learn topic labels, as the topic grid shows them (src/data/questions.ts).
const TOPICS = ['Les vacances', 'L’école', 'La famille', 'La nourriture', 'Les loisirs', 'L’environnement'];

function PickVisual() {
  return (
    <div className="w-full rounded-2xl border mk-hairline mk-surface p-3.5" aria-hidden="true">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-ink-faint)' }}>
          0520 topics
        </span>
        <span className="text-[11px] font-medium" style={{ color: 'var(--mk-accent)' }}>
          Selected
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {TOPICS.map((t, i) => (
          <span
            key={t}
            lang="fr"
            className="text-xs font-medium px-2.5 py-1 rounded-full border inline-flex items-center gap-1.5"
            style={
              i === 0
                ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)', color: 'var(--mk-ink)' }
                : { borderColor: 'var(--mk-hairline-strong)', color: 'var(--mk-ink-muted)' }
            }
          >
            {i === 0 && (
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--mk-accent)' }} />
            )}
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function SpeakVisual() {
  return (
    <div className="w-full rounded-2xl border mk-hairline mk-surface p-3.5" aria-hidden="true">
      <div className="flex items-center gap-3 mb-2.5">
        <span
          className="w-9 h-9 rounded-full inline-flex items-center justify-center shrink-0"
          style={{ background: 'var(--mk-accent-strong)', color: 'var(--mk-accent-ink)' }}
        >
          <Mic size={16} />
        </span>
        <span className="mk-wave flex items-center gap-[3px] h-6">
          {[10, 20, 26, 14, 22, 8, 18, 24, 12, 20, 9, 16, 22, 11].map((h, i) => (
            <span key={i} style={{ height: h }} />
          ))}
        </span>
        <span className="ml-auto text-[11px] font-medium tabular-nums" style={{ color: 'var(--mk-ink-faint)' }}>
          0:09
        </span>
      </div>
      <p className="text-xs leading-relaxed truncate" lang="fr" style={{ color: 'var(--mk-ink-muted)' }}>
        « L’été dernier, j’ai allé en Espagne… »
      </p>
    </div>
  );
}

function FixVisual() {
  return (
    <div className="w-full rounded-2xl border mk-hairline mk-surface p-3.5" aria-hidden="true">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-good)' }}>
          Fix this first
        </span>
        <Check size={14} style={{ color: 'var(--mk-good)' }} />
      </div>
      <p className="text-sm leading-relaxed" lang="fr">
        <span className="mk-mark-bad line-through decoration-1">j’ai allé</span>
        <span style={{ color: 'var(--mk-ink-faint)' }}> → </span>
        <span className="mk-mark-good">je suis allé</span>
      </p>
      <p className="text-xs mt-1.5" style={{ color: 'var(--mk-ink-muted)' }}>
        <span lang="fr">Aller</span> takes <span lang="fr">être</span> in the past.
      </p>
    </div>
  );
}

const STEPS: { n: string; badge: string; phase: string; title: string; body: string; visual: ReactNode }[] = [
  {
    n: '1',
    badge: '01',
    phase: 'Choose',
    title: 'Pick a question',
    body: 'Choose a topic like holidays, school or family. When you feel ready, take a full mock exam instead.',
    visual: <PickVisual />,
  },
  {
    n: '2',
    badge: '02',
    phase: 'Speak',
    title: 'Answer out loud',
    body: 'Tap the mic and speak, just like in the exam. Your answer is written out so you can see exactly what you said.',
    visual: <SpeakVisual />,
  },
  {
    n: '3',
    badge: '03',
    phase: 'Refine',
    title: 'Fix it and go again',
    body: 'See what worked, what to fix first and a better way to say it. Then try again and feel the difference.',
    visual: <FixVisual />,
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works">
      <Reveal>
        <SectionHeading
          eyebrow="How it works"
          title="Three steps. One question at a time."
          intro="No setup, no textbooks. Just you, a question and your voice."
        />
      </Reveal>

      <div className="relative">
        <div
          aria-hidden="true"
          className="hidden md:block absolute top-[42px] left-[8%] right-[8%] border-t border-dashed mk-hairline-strong pointer-events-none"
        />
        <ol className="relative grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {STEPS.map((step, i) => (
            <li key={step.n} className="h-full">
              <Reveal delayMs={i * 90} className="h-full">
                <div className="mk-card rounded-3xl p-6 h-full flex flex-col">
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="inline-flex items-center gap-2.5" aria-hidden="true">
                      <span
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center text-xs font-bold tabular-nums border"
                        style={{
                          background: 'var(--mk-accent-soft)',
                          color: 'var(--mk-accent)',
                          borderColor: 'color-mix(in srgb, var(--mk-accent) 28%, transparent)',
                        }}
                      >
                        {step.badge}
                      </span>
                      <span
                        className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                        style={{ color: 'var(--mk-ink-faint)' }}
                      >
                        {step.phase}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="w-7 h-7 rounded-full inline-flex items-center justify-center border mk-hairline"
                      style={
                        i < STEPS.length - 1
                          ? { color: 'var(--mk-ink-faint)', background: 'var(--mk-surface)' }
                          : {
                              color: 'var(--mk-good)',
                              background: 'color-mix(in srgb, var(--mk-good) 12%, transparent)',
                              borderColor: 'color-mix(in srgb, var(--mk-good) 28%, transparent)',
                            }
                      }
                    >
                      {i < STEPS.length - 1 ? <ArrowRight size={13} /> : <Check size={13} />}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold mb-2.5">
                    <span className="sr-only">Step {step.n}: </span>
                    {step.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed mb-6" style={{ color: 'var(--mk-ink-muted)' }}>
                    {step.body}
                  </p>
                  <div className="mt-auto flex items-stretch">{step.visual}</div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      <Reveal delayMs={240}>
        <div className="mt-8 md:mt-10 rounded-2xl border mk-hairline mk-surface px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
            <span className="font-semibold" style={{ color: 'var(--mk-ink)' }}>
              Try a question now
            </span>{' '}
            — or jump straight to Paper 3 format.
          </p>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => startPractisingFree('hero_start')}
              className="mk-cta mk-focus inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold min-h-[44px]"
            >
              Try one question
              <ArrowRight size={13} aria-hidden="true" />
            </button>
            <a
              href="#exam"
              className="mk-link mk-focus inline-flex items-center gap-1 text-xs font-semibold min-h-[44px] px-2 rounded-full"
            >
              See Paper 3 format
              <ArrowDown size={13} aria-hidden="true" />
            </a>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
