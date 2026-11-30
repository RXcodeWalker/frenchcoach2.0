import { ChevronDown, Volume2 } from 'lucide-react';
import { findVerb } from '../../data/verbs';
import { conjugate } from '../../domain/conjugation/conjugate';
import type { Speaker } from './audio';
import { ETRE_MOVERS, FUTURE_STEMS, GUIDE, SPELLING_RULES } from './guide';
import { FORM_INFO, FORM_ORDER } from './forms';

const byForm = new Map(GUIDE.map(g => [g.form, g] as const));

function Say({ text, speaker, enabled }: { text: string; speaker: Speaker; enabled: boolean }) {
  if (!enabled) return null;
  return (
    <button
      type="button"
      onClick={() => void speaker.speak(text)}
      aria-label={`Hear “${text}”`}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-ink-muted transition-colors duration-state ease-smooth hover:bg-track hover:text-ink"
    >
      <Volume2 size={16} aria-hidden="true" />
    </button>
  );
}

/**
 * The tense guide: what each tense says, how it is built, the words that point
 * to it, a trap to watch, and three examples. Every example is checked against
 * the engine (`guide.test.ts`), so the guide cannot say something the drills
 * would mark wrong.
 */
export function GuideView({ speaker, voiceOk }: { speaker: Speaker; voiceOk: boolean }) {
  return (
    <div className="flex flex-col gap-4" data-testid="verbgym-guide">
      <section className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-action-text">Tense guide</p>
        <h2 className="mt-2 text-title text-ink">What each tense is for</h2>
        <p className="mt-1.5 text-[15px] font-light leading-[1.6] text-ink-muted">
          Fifteen forms, in the order you meet them. Open one for how it is built, the words that signal it, and examples you can hear.
        </p>
      </section>

      <div className="flex flex-col gap-3">
        {FORM_ORDER.map(f => {
          const info = FORM_INFO[f];
          const g = byForm.get(f)!;
          return (
            <details key={f} className="group rounded-card border border-hairline bg-surface shadow-card" data-testid={`verbgym-guide-${f}`}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3">
                <span>
                  <span className="text-[16px] font-semibold text-ink">{info.fr}</span>
                  <span className="ml-2 text-[13px] text-ink-subtle">{info.en} · {info.level}</span>
                  <span className="mt-0.5 block text-[14px] text-ink-muted">{info.idea}</span>
                </span>
                <ChevronDown size={18} className="shrink-0 text-ink-subtle" aria-hidden="true" />
              </summary>
              <div className="flex flex-col gap-4 border-t border-hairline px-5 py-4">
                <div>
                  <p className="text-eyebrow uppercase text-ink-subtle">How it is built</p>
                  <p className="mt-1 text-[15px] leading-[1.5] text-ink">{info.recipe}</p>
                </div>
                <div>
                  <p className="text-eyebrow uppercase text-ink-subtle">Words that point to it</p>
                  <ul className="mt-1.5 flex flex-wrap gap-2">
                    {g.signals.map(s => (
                      <li key={s} className="rounded-pill bg-surface-recessed px-3 py-1 text-[13px] text-ink-muted" lang="fr">{s}</li>
                    ))}
                  </ul>
                </div>
                <p className="rounded-control bg-surface-recessed p-3 text-[14px] leading-[1.5] text-ink-muted">
                  <span className="font-semibold text-ink">Watch: </span>{g.watch}
                </p>
                <ul className="flex flex-col divide-y divide-hairline">
                  {g.examples.map(e => {
                    const verb = findVerb(e.verb);
                    const c = verb ? conjugate(verb, f, e.subject) : null;
                    return (
                      <li key={e.fr} className="flex items-start gap-2 py-2.5">
                        <Say text={e.fr} speaker={speaker} enabled={voiceOk} />
                        <div className="min-w-0">
                          <p className="text-[16px] font-semibold text-ink" lang="fr">{e.fr}</p>
                          <p className="text-[13px] text-ink-muted" lang="en">{e.en}</p>
                          {c && <p className="mt-0.5 text-[12px] text-ink-subtle"><span lang="fr">{e.verb}</span>: <span lang="fr">{c.phrase}</span></p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </details>
          );
        })}
      </div>

      <section className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <h2 className="text-section text-ink">Verbs that take être</h2>
        <p className="mt-1 text-[14px] text-ink-muted">
          Seventeen verbs of movement and change, and every reflexive verb. The participle agrees with the subject: <span lang="fr">elle est allée</span>.
          The classic mnemonic spells <span className="font-semibold">DR MRS VANDERTRAMP</span>.
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 md:grid-cols-3" data-testid="verbgym-etre">
          {ETRE_MOVERS.map(m => (
            <li key={m.inf} className="flex items-baseline gap-2 rounded-control bg-surface-recessed px-3 py-2">
              <span className="w-5 text-[13px] font-semibold text-action-text">{m.mnemonic}</span>
              <span className="text-[15px] font-semibold text-ink" lang="fr">{m.inf}</span>
              <span className="text-[13px] text-ink-subtle" lang="en">{m.en}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <h2 className="text-section text-ink">Irregular future stems</h2>
        <p className="mt-1 text-[14px] text-ink-muted">The future and the conditional share one stem. These verbs have their own.</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="verbgym-future-stems">
          {FUTURE_STEMS.map(s => (
            <li key={s.inf} className="rounded-control bg-surface-recessed px-3 py-2">
              <span className="block text-[13px] text-ink-subtle" lang="fr">{s.inf}</span>
              <span className="text-[16px] font-semibold text-ink" lang="fr">{s.stem}-</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <h2 className="text-section text-ink">Regular verbs that change their spelling</h2>
        <ul className="mt-3 flex flex-col divide-y divide-hairline" data-testid="verbgym-spelling">
          {SPELLING_RULES.map(r => (
            <li key={r.title} className="py-3">
              <p className="text-[15px] font-semibold text-ink" lang="fr">{r.title}</p>
              <p className="mt-0.5 text-[14px] text-ink-muted">{r.rule}</p>
              <p className="mt-1 text-[15px] text-ink" lang="fr">{r.show.map(([, , phrase]) => phrase).join(' · ')}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
