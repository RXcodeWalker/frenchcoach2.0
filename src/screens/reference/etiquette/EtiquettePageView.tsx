import { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, MessageCircle, MessagesSquare, Volume2, XCircle } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  ETIQUETTE_HUB_PATH,
  etiquettePath,
  getEtiquetteCategory,
  getEtiquetteSeo,
  getEtiquetteSituation,
  type EtiquetteSituation,
} from '../../../data/reference/etiquette';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { speakFrench, stopFrenchAudio } from './speech';

export function EtiquettePageView({ slug }: { slug: string }) {
  const situation: EtiquetteSituation | undefined = getEtiquetteSituation(slug);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    setRevealedHints({});
    setSelectedAnswers({});
    setActiveAudioKey(null);
    return () => {
      stopFrenchAudio();
    };
  }, [slug]);

  if (!situation) return <EtiquetteNotFound />;

  const category = getEtiquetteCategory(situation.category);
  const path = etiquettePath(situation.slug);
  const related = situation.related
    .map((s) => getEtiquetteSituation(s))
    .filter((s): s is EtiquetteSituation => s !== undefined);

  const playAudio = async (key: string, text: string) => {
    setActiveAudioKey(key);
    await speakFrench(text);
    setActiveAudioKey((prev) => (prev === key ? null : prev));
  };

  return (
    <MarketingLayout
      route={path}
      seo={getEtiquetteSeo(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Etiquette & Politeness', href: ETIQUETTE_HUB_PATH },
        { label: situation.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <div>
            <Eyebrow>
              {category.title} · {situation.readingTime}
            </Eyebrow>
            <p className="text-sm font-medium -mt-2" style={MUTED}>
              <Fr>{situation.frTitle}</Fr>
            </p>
          </div>

          <h1 className="font-display text-4xl md:text-5xl leading-tight">{situation.title}</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {situation.summary}
          </p>
        </header>

        <div className="space-y-8">
          {situation.sections.map((section, idx) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-display text-2xl">{section.heading}</h2>
              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-base leading-relaxed" style={MUTED}>
                  {p}
                </p>
              ))}
              {section.highlightFr && (
                <div
                  className="rounded-2xl border p-4 md:p-5 flex items-start justify-between gap-4 mt-3"
                  style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
                >
                  <div className="space-y-1">
                    <Fr as="p" className="text-base font-semibold leading-relaxed">
                      « {section.highlightFr} »
                    </Fr>
                    {section.highlightEn && (
                      <p className="text-sm leading-relaxed" style={MUTED}>
                        {section.highlightEn}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void playAudio(`quote-${idx}`, section.highlightFr!)}
                    aria-label="Listen to example French sentence"
                    className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full border mk-hairline-strong"
                    style={{ background: 'var(--mk-card)' }}
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>
          ))}
        </div>

        <section id="dos-and-donts" className="space-y-4">
          <h2 className="font-display text-2xl">Do’s &amp; don’ts</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {situation.dosAndDonts.map((item) => {
              const isDo = item.type === 'do';
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border mk-hairline p-5 space-y-2"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  <div className="flex items-center gap-2">
                    {isDo ? (
                      <CheckCircle2 size={18} aria-hidden="true" style={{ color: 'var(--mk-accent)' }} />
                    ) : (
                      <XCircle size={18} aria-hidden="true" style={{ color: 'var(--mk-warn)' }} />
                    )}
                    <span
                      className="text-xs font-bold uppercase tracking-wide"
                      style={{ color: isDo ? 'var(--mk-accent)' : 'var(--mk-warn)' }}
                    >
                      {isDo ? 'Do' : 'Don’t'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg leading-snug">{item.title}</h3>
                  <p className="text-sm leading-relaxed" style={MUTED}>
                    {item.detail}
                  </p>
                  {item.exampleFr && (
                    <div className="pt-2 border-t mk-hairline space-y-0.5">
                      <p className="text-sm font-semibold">
                        <Fr>« {item.exampleFr} »</Fr>
                      </p>
                      {item.exampleEn && (
                        <p className="text-xs" style={FAINT}>
                          {item.exampleEn}
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section id="phrases" className="space-y-4">
          <div>
            <h2 className="font-display text-2xl">Key French phrases &amp; softeners</h2>
            <p className="text-sm mt-1" style={FAINT}>
              Tap the speaker button on any phrase to hear its French pronunciation.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {situation.phrases.map((phrase, idx) => {
              const key = `phrase-${idx}`;
              const active = activeAudioKey === key;
              return (
                <li
                  key={phrase.fr}
                  className="rounded-xl border p-4 flex items-start justify-between gap-3 transition-colors"
                  style={
                    active
                      ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                      : { borderColor: 'var(--mk-hairline)', background: 'var(--mk-surface)' }
                  }
                >
                  <div>
                    <p className="font-semibold text-base">
                      <Fr>{phrase.fr}</Fr>
                    </p>
                    <p className="text-sm mt-0.5" style={MUTED}>
                      {phrase.en}
                    </p>
                    {(phrase.register || phrase.note) && (
                      <p className="text-xs mt-1" style={FAINT}>
                        {[phrase.register, phrase.note].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void playAudio(key, phrase.fr)}
                    aria-label={`Pronounce ${phrase.fr}`}
                    className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline-strong"
                    style={{ background: 'var(--mk-card)' }}
                  >
                    <Volume2 size={15} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="dialogue" className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <MessagesSquare size={22} aria-hidden="true" style={{ color: 'var(--mk-accent)' }} />
            Realistic mini-dialogue
          </h2>
          <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
            {situation.dialogue.context}
          </p>
          <div className="mk-card rounded-2xl p-5 space-y-3">
            {situation.dialogue.lines.map((line, idx) => {
              const key = `line-${idx}`;
              const active = activeAudioKey === key;
              return (
                <div
                  key={`${line.speaker}-${idx}`}
                  className="rounded-xl border p-3.5 flex items-start justify-between gap-3"
                  style={
                    active
                      ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                      : { borderColor: 'var(--mk-hairline)', background: 'var(--mk-surface)' }
                  }
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                      {line.speaker}
                    </p>
                    <p className="text-base font-semibold">
                      <Fr>{line.fr}</Fr>
                    </p>
                    <p className="text-sm" style={MUTED}>
                      {line.en}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void playAudio(key, line.fr)}
                    aria-label={`Listen to ${line.speaker}'s line`}
                    className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline-strong"
                    style={{ background: 'var(--mk-card)' }}
                  >
                    <Volume2 size={15} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section id="self-check" className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <HelpCircle size={22} aria-hidden="true" style={{ color: 'var(--mk-accent)' }} />
            Quick self-check
          </h2>
          <div className="space-y-4">
            {situation.quiz.map((q, qIdx) => {
              const picked = selectedAnswers[qIdx];
              return (
                <article key={q.question} className="mk-card rounded-2xl p-5 space-y-3">
                  <h3 className="font-semibold text-base md:text-lg">{q.question}</h3>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = picked === oIdx;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          aria-pressed={isSelected}
                          className="mk-focus text-left rounded-xl border px-4 py-3 text-sm font-medium transition-colors"
                          style={
                            isSelected
                              ? {
                                  borderColor: opt.correct ? 'var(--mk-accent)' : 'var(--mk-warn)',
                                  background: 'var(--mk-accent-soft)',
                                }
                              : { borderColor: 'var(--mk-hairline-strong)', background: 'var(--mk-surface)' }
                          }
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && q.options[picked] && (
                    <p
                      className="text-sm leading-relaxed pt-2 border-t mk-hairline"
                      style={{ color: q.options[picked].correct ? 'var(--mk-accent)' : 'var(--mk-warn)' }}
                    >
                      {q.options[picked].correct ? 'Correct: ' : 'Not quite: '}
                      <span style={MUTED}>{q.options[picked].explanation}</span>
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section id="speaking-prompts" className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <MessageCircle size={22} aria-hidden="true" style={{ color: 'var(--mk-accent)' }} />
            Speaking-practice prompts
          </h2>
          <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
            Listen to each prompt, pause to respond out loud in French, and reveal the tip if you want a phrasing idea.
          </p>
          <div className="space-y-4">
            {situation.speakingPrompts.map((prompt, idx) => {
              const shown = Boolean(revealedHints[idx]);
              return (
                <article key={prompt.fr} className="mk-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <Fr as="p" className="text-base md:text-lg font-semibold leading-snug">
                        {prompt.fr}
                      </Fr>
                      <p className="text-sm" style={MUTED}>
                        {prompt.en}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void playAudio(`prompt-${idx}`, prompt.fr)}
                      aria-label={`Listen to speaking prompt ${idx + 1}`}
                      className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full border mk-hairline-strong text-xs font-semibold"
                    >
                      <Volume2 size={14} aria-hidden="true" />
                      Hear prompt
                    </button>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setRevealedHints((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      aria-expanded={shown}
                      className="mk-link mk-focus text-xs font-semibold underline"
                    >
                      {shown ? 'Hide answer tip' : 'Show answer tip'}
                    </button>
                    {shown && (
                      <p
                        className="text-sm leading-relaxed mt-2 pl-3 border-l-2"
                        style={{ borderColor: 'var(--mk-accent)', ...MUTED }}
                      >
                        {prompt.hint}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="related">
          <h2 className="font-display text-2xl mb-4">Keep exploring French etiquette</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <LinkCard
                key={item.slug}
                href={etiquettePath(item.slug)}
                title={item.title}
                sub={item.summary}
              />
            ))}
            <LinkCard
              href={ETIQUETTE_HUB_PATH}
              title="All etiquette situations"
              sub="Return to the Etiquette Hub & Tu/Vous decision tree"
            />
          </div>
        </section>

        <PracticePanel
          heading={`Practise ${situation.title.toLowerCase()} out loud`}
          body="Rehearse real-world French greetings, polite requests, and everyday social situations with instant feedback."
          button="Start practising free"
          cta="culture_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

function EtiquetteNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Etiquette guide not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no etiquette guide at that address. Browse all situations in the{' '}
          <a href={ETIQUETTE_HUB_PATH} className="mk-link">
            Etiquette Hub
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
