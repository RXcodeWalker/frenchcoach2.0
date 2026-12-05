import { Section } from '../../components/marketing/Section';
import { Reveal } from '../../components/marketing/Reveal';

const STATS = [
  { value: '97%', label: 'IGCSE French (A*)' },
  { value: 'A2 · B1', label: 'DELF, both with distinction' },
];

export function Founder() {
  return (
    <Section>
      <Reveal>
        <div className="mk-card rounded-[28px] md:rounded-[32px] p-6 sm:p-8 md:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-8 lg:gap-12 items-stretch">
            <div className="flex flex-col justify-between">
              <div>
                <p className="mk-eyebrow mb-4">From the founder</p>
                <h2 className="font-display text-3xl md:text-4xl leading-[1.12] mb-6">Why I built this</h2>
                <blockquote
                  className="border-l-2 pl-5 md:pl-6 space-y-4 m-0"
                  style={{ borderColor: 'var(--mk-accent)' }}
                >
                  <p className="text-[15px] leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
                    I went to a bilingual school where French started as just another timetable subject. By Grade 10, I
                    could read and write it fine — but put on the spot to actually speak it, I froze.
                  </p>
                  <p className="text-[15px] leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
                    I ended up scoring 97% (A*) in IGCSE French, with DELF A2 and B1 distinctions, mostly by finding
                    ways to practise speaking that my classroom couldn’t give me thirty students at a time. French Coach
                    is that practice, built for anyone else stuck in the same gap.
                  </p>
                </blockquote>
              </div>

              <div className="mt-8 pt-6 border-t mk-hairline flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="mk-icon-tile w-10 h-10 rounded-full inline-flex items-center justify-center font-display text-sm"
                  >
                    OJ
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Om Jhamvar · Founder</p>
                    <p className="text-xs" style={{ color: 'var(--mk-ink-faint)' }}>
                      Built from IGCSE &amp; DELF speaking prep
                    </p>
                  </div>
                </div>
                <a
                  href="/story"
                  className="mk-link mk-focus text-sm font-semibold underline inline-flex items-center min-h-[44px]"
                >
                  Read the story →
                </a>
              </div>
            </div>

            <aside
              className="mk-surface rounded-2xl border mk-hairline p-6 flex flex-col justify-between gap-6"
              aria-label="Founder exam results"
            >
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-5"
                  style={{ color: 'var(--mk-ink-faint)' }}
                >
                  Exam results
                </p>
                <div className="space-y-5">
                  {STATS.map((s, i) => (
                    <div key={s.label}>
                      {i > 0 && <div className="h-px mb-5" style={{ background: 'var(--mk-hairline)' }} />}
                      <p className="font-display text-4xl leading-none" style={{ color: 'var(--mk-ink)' }}>
                        {s.value}
                      </p>
                      <p className="text-sm mt-2" style={{ color: 'var(--mk-ink-muted)' }}>
                        {s.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs leading-relaxed pt-4 border-t mk-hairline" style={{ color: 'var(--mk-ink-faint)' }}>
                Designed around speaking out loud and fixing real errors — not passive flashcards.
              </p>
            </aside>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
