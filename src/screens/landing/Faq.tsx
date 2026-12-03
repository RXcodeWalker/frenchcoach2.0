import { Plus } from 'lucide-react';
import { Section } from '../../components/marketing/Section';
import { Reveal } from '../../components/marketing/Reveal';
import { SectionHeading } from './SectionHeading';
import { LANDING_FAQ } from './landingContent';

// Native <details>: keyboard and screen-reader support for free, works
// without JS, and every answer is in the static markup for crawlers. The
// FAQPage JSON-LD in src/config/seo.ts is built from the same LANDING_FAQ.
export function Faq() {
  return (
    <Section id="faq">
      <div className="grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr] gap-10 lg:gap-16 items-start">
        <Reveal>
          <div>
            <SectionHeading eyebrow="FAQ" title="Questions, answered." />
            <div className="-mt-4 rounded-2xl border mk-hairline mk-surface p-5 space-y-3">
              <p className="text-sm leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
                No account or card is required to start speaking. Try your first question as a guest, then sign up free
                when you want to save your progress.
              </p>
              <a
                href="/igcse-french-speaking"
                className="mk-link mk-focus text-sm font-semibold underline inline-flex items-center min-h-[44px]"
              >
                Read the full Paper 3 guide →
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="space-y-3">
            {LANDING_FAQ.map((item, i) => (
              <details
                key={item.question}
                className="mk-faq group rounded-2xl border mk-hairline px-5 sm:px-6 transition-colors hover:bg-[var(--mk-surface)] open:bg-[var(--mk-surface)] open:border-[var(--mk-hairline-strong)]"
              >
                <summary className="flex items-center justify-between gap-4 py-5 min-h-[44px] text-base md:text-lg font-semibold rounded-md">
                  <span className="flex items-baseline gap-3.5 text-left">
                    <span
                      aria-hidden="true"
                      className="text-xs font-semibold tabular-nums shrink-0"
                      style={{ color: 'var(--mk-accent)' }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{item.question}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="mk-faq-icon w-8 h-8 shrink-0 rounded-full border mk-hairline-strong inline-flex items-center justify-center"
                    style={{ color: 'var(--mk-ink-muted)' }}
                  >
                    <Plus size={15} />
                  </span>
                </summary>
                <div className="pb-5 pl-7 sm:pl-8 pr-4 sm:pr-10">
                  <p className="text-[15px] leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
                    {item.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
