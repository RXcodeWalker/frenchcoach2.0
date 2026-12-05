import { Section } from '../../components/marketing/Section';
import { CtaButton } from '../../components/marketing/CtaButton';
import { Reveal } from '../../components/marketing/Reveal';
import { startPractisingFree, trackSignInLink } from '../../components/marketing/startPractisingFree';
import { useSignedInApp } from '../../components/marketing/useSignedInApp';

const REASSURANCE_ITEMS = ['No card required', 'Browser microphone only', 'Free daily practice'];

export function FinalCta() {
  const { isSignedInApp } = useSignedInApp();
  return (
    <Section>
      <Reveal>
        <div className="mk-card relative overflow-hidden rounded-[32px] px-6 py-14 md:px-12 md:py-20 text-center">
          <div aria-hidden="true" className="mk-hero-glow absolute inset-0 pointer-events-none" />
          <div className="relative flex flex-col items-center">
            <p className="mk-eyebrow mb-4" lang="fr">
              Prêt à parler ?
            </p>
            <h2 className="font-display text-3xl md:text-5xl leading-[1.1] mb-5 max-w-2xl">
              Your French is already in there. Time to say it out loud.
            </h2>
            <p className="text-base md:text-lg mb-8 max-w-md" style={{ color: 'var(--mk-ink-muted)' }}>
              Answer your first question in the next minute. No account needed to try.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {isSignedInApp ? (
                <>
                  <CtaButton href="/">Back to App Home</CtaButton>
                  <CtaButton href="/resources" variant="secondary">
                    All resources
                  </CtaButton>
                </>
              ) : (
                <>
                  <CtaButton onClick={() => startPractisingFree('final_start')}>Start practising free</CtaButton>
                  <CtaButton href="/login" variant="secondary" onClick={() => trackSignInLink('final_sign_in')}>
                    Sign in
                  </CtaButton>
                </>
              )}
            </div>
            <p
              className="mt-7 pt-6 border-t mk-hairline text-xs sm:text-sm flex flex-wrap items-center justify-center gap-x-3 gap-y-1 max-w-md w-full"
              style={{ color: 'var(--mk-ink-faint)' }}
            >
              {REASSURANCE_ITEMS.map((item, i) => (
                <span key={item} className="inline-flex items-center gap-3">
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <span>{item}</span>
                </span>
              ))}
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
