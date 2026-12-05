import { ArrowDown, BookOpen, ChevronRight, ClipboardCheck, MessageSquare } from 'lucide-react';
import { Eyebrow } from '../../components/marketing/Eyebrow';
import { CtaButton } from '../../components/marketing/CtaButton';
import { Reveal } from '../../components/marketing/Reveal';
import { startPractisingFree } from '../../components/marketing/startPractisingFree';
import { useSignedInApp } from '../../components/marketing/useSignedInApp';
import { IGCSE_PATH, TOPICS_HUB_PATH } from '../../data/seo/pathConstants';
import { LiveFeedbackDemo } from './LiveFeedbackDemo';

const CAPABILITIES = [
  {
    icon: MessageSquare,
    title: 'Role-play & topic practice',
    detail: 'Guided 0520 speaking prompts',
    href: TOPICS_HUB_PATH,
  },
  {
    icon: ClipboardCheck,
    title: 'Paper 3 (/40) mock exams',
    detail: 'Role play + two topics',
    href: '#exam',
  },
  {
    icon: BookOpen,
    title: 'Free guides & library',
    detail: 'Marking, grammar & phrases',
    href: IGCSE_PATH,
  },
] as const;

export function Hero() {
  const { isSignedInApp } = useSignedInApp();
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="mk-hero-glow absolute inset-0 pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-4 md:px-6 pt-10 sm:pt-12 md:pt-20 pb-14 md:pb-24 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-14 items-center">
        <Reveal immediate>
          <Eyebrow>IGCSE French · Speaking exam practice</Eyebrow>
          <h1 className="font-display text-[38px] sm:text-5xl md:text-[56px] leading-[1.05] tracking-tight mb-5">
            Speak French out loud.{' '}
            <span style={{ color: 'var(--mk-accent)' }}>Know exactly what to fix.</span>
          </h1>
          <p className="text-base md:text-lg leading-relaxed mb-7 max-w-lg" style={{ color: 'var(--mk-ink-muted)' }}>
            Answer exam-style speaking questions, get clear feedback on every answer, and sit full
            mock exams marked against the Cambridge 0520 speaking criteria.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 mb-3.5">
            {isSignedInApp ? (
              <CtaButton href="/">Back to App Home</CtaButton>
            ) : (
              <CtaButton onClick={() => startPractisingFree('hero_start')}>Start practising free</CtaButton>
            )}
            <a
              href="#how-it-works"
              className="mk-link mk-focus inline-flex items-center gap-1.5 text-sm font-semibold min-h-[44px] px-1 rounded-full self-start sm:self-auto"
            >
              See how it works
              <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <p className="text-sm" style={{ color: 'var(--mk-ink-faint)' }}>
            {isSignedInApp ? 'You are signed in — jump back to Home or browse all free guides below.' : 'No account needed to try.'}
          </p>

          <div className="mt-8 pt-6 border-t mk-hairline">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-3"
              style={{ color: 'var(--mk-ink-faint)' }}
            >
              Inside French Coach
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CAPABILITIES.map(({ icon: Icon, title, detail, href }) => (
                <li key={title}>
                  <a
                    href={href}
                    className="mk-cta-secondary mk-focus group rounded-2xl border mk-hairline mk-surface p-3.5 min-h-[44px] h-full flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2.5"
                  >
                    <div className="flex items-center justify-between sm:w-full shrink-0">
                      <span
                        aria-hidden="true"
                        className="mk-icon-tile w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0"
                      >
                        <Icon size={15} />
                      </span>
                      <ChevronRight
                        size={14}
                        aria-hidden="true"
                        className="hidden sm:inline-block transition-transform group-hover:translate-x-0.5"
                        style={{ color: 'var(--mk-ink-faint)' }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="mk-link block text-[13px] font-semibold leading-snug">{title}</span>
                      <span className="block text-xs mt-0.5 leading-snug" style={{ color: 'var(--mk-ink-muted)' }}>
                        {detail}
                      </span>
                    </div>
                    <ChevronRight
                      size={14}
                      aria-hidden="true"
                      className="sm:hidden shrink-0"
                      style={{ color: 'var(--mk-ink-faint)' }}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal immediate delayMs={120}>
          <LiveFeedbackDemo />
        </Reveal>
      </div>
    </section>
  );
}
