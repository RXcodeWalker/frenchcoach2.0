import { useMemo, useState } from 'react';
import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { getPublicToolsSeo } from '../../config/publicToolsSeo';
import { liaisonForPublic } from '../../domain/frenchTools/liaisonForSentence';
import { TOOL_LIAISON_PATH, TOOLS_HUB_PATH } from '../../data/publicTools/paths';
import { Eyebrow, Fr, PracticePanel } from '../publicContent/parts';
import { MUTED } from '../publicContent/styles';

const EXAMPLE = 'Les amis arrivent et une fille attend.';

export function LiaisonTool() {
  const [sentence, setSentence] = useState(EXAMPLE);
  const rows = useMemo(() => liaisonForPublic(sentence), [sentence]);

  return (
    <MarketingLayout
      route={TOOL_LIAISON_PATH}
      seo={getPublicToolsSeo(TOOL_LIAISON_PATH)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Free French tools', href: TOOLS_HUB_PATH },
        { label: 'Liaison checker' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-10">
        <header>
          <Eyebrow>Free tool</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">French liaison checker</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            See where liaison is <strong>compulsory</strong> or <strong>forbidden</strong> between neighbouring words —
            using the same cited rules as French Coach’s pronunciation lab. If no rule applies, the tool stays silent:
            it does not mark optional liaisons.
          </p>
        </header>

        <section className="rounded-xl border mk-hairline p-6 space-y-4" style={{ background: 'var(--mk-surface)' }}>
          <label className="block">
            <span className="text-sm font-semibold">French sentence</span>
            <textarea
              className="mt-1 w-full min-h-[120px] rounded-lg border mk-hairline px-3 py-2 text-base"
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              lang="fr"
            />
          </label>

          {rows.length === 0 ? (
            <p className="text-sm" style={MUTED}>
              No compulsory or forbidden liaison is listed for this sentence — that may mean every link here is optional or
              unclear.
            </p>
          ) : (
            <ul className="space-y-3">
              {rows.map((row) => (
                <li key={`${row.pair}-${row.ruleId}`} className="rounded-lg border mk-hairline p-3">
                  <p className="text-sm font-semibold capitalize">{row.kind}</p>
                  <Fr as="p" className="text-base">
                    {row.pair}
                    {row.kind === 'compulsory' && row.consonant ? (
                      <span className="text-sm" style={MUTED}>
                        {' '}
                        → link with [{row.consonant}]
                      </span>
                    ) : null}
                  </Fr>
                  <p className="text-sm mt-1" style={MUTED}>
                    {row.summary}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="font-display text-xl mb-2">How to read the results</h2>
          <p className="text-base leading-relaxed" style={MUTED}>
            Compulsory links are those a cited rule says you must make (for example <Fr>les</Fr> + vowel). Forbidden
            links are those a rule blocks (for example after <Fr>et</Fr>, or before an <em>h aspiré</em>). Everything
            else — including most everyday speech — may link or not depending on register; this tool deliberately says
            nothing about those cases.
          </p>
        </section>

        <PracticePanel
          heading="Train liaison in full sentences"
          body="Pronunciation Lab in French Coach shows the same compulsory links on sentences you record — with feedback on sounds."
          button="Start practising free"
          cta="tools_liaison_start"
          to="/learn/sounds"
        />
      </div>
    </MarketingLayout>
  );
}