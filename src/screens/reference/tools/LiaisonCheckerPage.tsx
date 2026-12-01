import { useMemo, useState } from 'react';
import {
  SAMPLE_LIAISON_SENTENCES,
  TOOLS_LIST,
  analyzeLiaisons,
  type LiaisonType,
} from '../../../data/reference/tools';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { SpeakButton } from './SpeakButton';
import { ToolsShell } from './ToolsShell';

const TOOL = TOOLS_LIST.find((t) => t.slug === 'liaison-checker')!;

const BADGE_STYLE: Record<LiaisonType, { color: string; label: string; symbol: string }> = {
  obligatory: { color: 'var(--mk-good)', label: 'Obligatory', symbol: '‿' },
  optional: { color: 'var(--mk-warn)', label: 'Optional', symbol: '~' },
  forbidden: { color: 'var(--mk-bad)', label: 'Forbidden', symbol: '‖' },
};

export function LiaisonCheckerPage() {
  const [sentence, setSentence] = useState(SAMPLE_LIAISON_SENTENCES[0].sentence);

  const analysis = useMemo(() => analyzeLiaisons(sentence), [sentence]);

  return (
    <ToolsShell tool={TOOL}>
      <section
        aria-label="Liaison checker"
        className="rounded-2xl border mk-hairline p-6 md:p-7 space-y-6"
        style={{ background: 'var(--mk-surface)' }}
      >
        <div>
          <label htmlFor="liaison-sentence-input" className="block text-sm font-semibold mb-2">
            Paste or type a French sentence
          </label>
          <textarea
            id="liaison-sentence-input"
            rows={3}
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            placeholder="e.g. Les amis ont un petit appartement."
            className="mk-focus w-full rounded-xl border mk-hairline-strong px-4 py-3 text-base leading-relaxed"
            style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide mr-1" style={FAINT}>
              Examples:
            </span>
            {SAMPLE_LIAISON_SENTENCES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => setSentence(sample.sentence)}
                className="mk-focus rounded-lg border mk-hairline px-3 py-1.5 text-xs font-medium min-h-[36px] transition-colors hover:border-[var(--mk-accent)]"
                style={{ background: 'var(--mk-card)', color: 'var(--mk-ink-muted)' }}
              >
                {sample.label}
              </button>
            ))}
          </div>
          <SpeakButton text={sentence} label="Listen to sentence" />
        </div>

        <div
          className="rounded-xl border mk-hairline p-5 space-y-4"
          style={{ background: 'var(--mk-card)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl">Annotated sentence</h2>
            <div className="flex flex-wrap gap-3 text-xs font-semibold">
              <span style={{ color: 'var(--mk-good)' }}>
                ‿ {analysis.counts.obligatory} obligatory
              </span>
              <span style={{ color: 'var(--mk-warn)' }}>
                ~ {analysis.counts.optional} optional
              </span>
              <span style={{ color: 'var(--mk-bad)' }}>
                ‖ {analysis.counts.forbidden} forbidden
              </span>
            </div>
          </div>

          <p className="text-xl leading-loose">
            <Fr>
              {analysis.tokens.map((token, idx) => {
                if (!token.liaisonAfter) {
                  return <span key={idx}>{token.text}</span>;
                }
                const style = BADGE_STYLE[token.liaisonAfter.type];
                return (
                  <span key={idx}>
                    <span>{token.text}</span>
                    <span
                      className="inline-flex items-center mx-1 px-1.5 py-0.5 rounded text-xs font-bold align-middle border"
                      style={{
                        borderColor: style.color,
                        color: style.color,
                      }}
                      title={`${style.label}: ${token.liaisonAfter.sound}`}
                    >
                      {style.symbol}{' '}
                      {token.liaisonAfter.type !== 'forbidden' ? token.liaisonAfter.sound : 'no'}
                    </span>
                  </span>
                );
              })}
            </Fr>
          </p>
        </div>

        <div>
          <h2 className="font-display text-xl mb-3">Liaison breakdown</h2>
          {analysis.matches.length === 0 ? (
            <p className="text-sm" style={MUTED}>
              No potential liaison pairs detected in this sentence. Try adding a determiner + vowel
              word like <Fr>les amis</Fr> or <Fr>nous avons</Fr>.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {analysis.matches.map((match) => {
                const style = BADGE_STYLE[match.type];
                return (
                  <li
                    key={match.id}
                    className="rounded-xl border mk-hairline p-4 flex flex-wrap items-center justify-between gap-4"
                    style={{ background: 'var(--mk-card)' }}
                  >
                    <div className="space-y-1 flex-1 min-w-[220px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-xs font-bold uppercase tracking-wide px-2 py-0.5 rounded border"
                          style={{ borderColor: style.color, color: style.color }}
                        >
                          {style.label}
                        </span>
                        <span className="text-base font-semibold">
                          <Fr>
                            {match.word1} {style.symbol} {match.word2}
                          </Fr>
                        </span>
                        <span className="text-xs font-mono" style={FAINT}>
                          {match.sound !== '✕' ? `sound: ${match.sound}` : 'no link'}
                        </span>
                      </div>
                      <p className="text-sm" style={MUTED}>
                        {match.rule}
                      </p>
                    </div>
                    <SpeakButton
                      text={`${match.word1} ${match.word2}`}
                      label="Hear pair"
                      compact
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </ToolsShell>
  );
}
