import { useMemo, useState } from 'react';
import { Search, Dumbbell } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { VERBS, findVerb } from '../../data/verbs';
import { conjugate, formsFor } from '../../domain/conjugation/conjugate';
import type { Verb } from '../../domain/conjugation/types';
import type { Speaker } from './audio';
import { MODEL_NOTES, familyOf } from './feedbackText';
import { FORM_INFO, FORM_ORDER } from './forms';
import { foldAccents } from './judge';
import { TenseTable } from './parts';

const START_WITH = ['être', 'avoir', 'aller', 'faire', 'prendre', 'venir', 'pouvoir', 'vouloir', 'savoir', 'manger', 'finir', 'se lever'];
const MAX_RESULTS = 40;

function search(query: string): Verb[] {
  const q = foldAccents(query.trim().toLowerCase());
  if (!q) return [];
  // "to buy" and "buy" both find acheter
  const qEn = q.replace(/^to /, '');
  const scored: { v: Verb; score: number }[] = [];
  for (const v of VERBS) {
    const inf = foldAccents(v.inf);
    const bare = foldAccents(v.bare);
    let score = -1;
    if (inf === q || bare === q) score = 0;
    else if (bare.startsWith(q) || inf.startsWith(q)) score = 1;
    else if (inf.includes(q)) score = 2;
    else if (` ${v.en.toLowerCase().replace(/[,()]/g, ' ').replace(/\s+/g, ' ')}`.includes(` ${qEn}`)) score = 3;
    if (score >= 0) scored.push({ v, score });
  }
  return scored.sort((a, b) => a.score - b.score || a.v.inf.length - b.v.inf.length).slice(0, MAX_RESULTS).map(s => s.v);
}

/**
 * Look up any verb: its full conjugation in every tense, with a voice for each
 * line, the family it belongs to, and a button to drill just that verb.
 */
export function TablesView({ speaker, voiceOk, onDrillVerb }: { speaker: Speaker; voiceOk: boolean; onDrillVerb: (inf: string) => void }) {
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const results = useMemo(() => search(query), [query]);
  const verb = picked ? findVerb(picked) ?? null : null;

  return (
    <div className="flex flex-col gap-4" data-testid="verbgym-tables">
      <section className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-action-text">Verb tables</p>
        <h2 className="mt-2 text-title text-ink">Look up any verb</h2>
        <p className="mt-1.5 text-[15px] font-light leading-[1.6] text-ink-muted">
          Type French or English: <span lang="fr">aller</span>, <span lang="fr">prendre</span>, “to buy”. Every tense, person by person.
        </p>
        <div className="relative mt-4">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setPicked(null);
            }}
            placeholder="Search a verb…"
            aria-label="Search a verb"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="none"
            data-testid="verbgym-search"
            className="h-12 w-full rounded-control border border-hairline-strong bg-surface pl-10 pr-3.5 text-[16px] text-ink placeholder:text-ink-subtle transition-colors duration-state ease-smooth focus:border-action focus:outline-none"
          />
        </div>

        {!verb && (
          <div className="mt-4">
            <p className="mb-2 text-eyebrow uppercase text-ink-subtle">{query.trim() ? `${results.length} found` : 'Start with'}</p>
            <ul className="flex flex-wrap gap-2" data-testid="verbgym-results">
              {(query.trim() ? results : START_WITH.map(findVerb).filter((v): v is Verb => !!v)).map(v => (
                <li key={v.inf}>
                  <button
                    type="button"
                    onClick={() => setPicked(v.inf)}
                    data-testid={`verbgym-pick-${v.inf}`}
                    className="flex min-h-11 flex-col items-start justify-center rounded-control border border-hairline-strong px-3.5 py-1.5 text-left transition-colors duration-state ease-smooth hover:bg-track"
                  >
                    <span className="text-[15px] font-semibold text-ink" lang="fr">{v.inf}</span>
                    <span className="text-[12px] text-ink-subtle" lang="en">{v.en}</span>
                  </button>
                </li>
              ))}
            </ul>
            {query.trim() && results.length === 0 && <p className="mt-2 text-[14px] text-ink-muted">No verb like that yet. Try the infinitive: <span lang="fr">parler</span>, not <span lang="fr">je parle</span>.</p>}
          </div>
        )}
      </section>

      {verb && <VerbCard verb={verb} speaker={speaker} voiceOk={voiceOk} onBack={() => setPicked(null)} onDrill={() => onDrillVerb(verb.inf)} />}
    </div>
  );
}

function VerbCard({ verb, speaker, voiceOk, onBack, onDrill }: { verb: Verb; speaker: Speaker; voiceOk: boolean; onBack: () => void; onDrill: () => void }) {
  const forms = FORM_ORDER.filter(f => formsFor(verb).includes(f));
  const family = familyOf(verb, 6);
  const note = MODEL_NOTES[verb.model];
  const pp = conjugate(verb, 'participe-passe', null);
  const prp = conjugate(verb, 'participe-present', null);
  const aux = verb.aux === 'both' ? 'être or avoir' : verb.aux === 'etre' ? 'être' : 'avoir';

  return (
    <>
      <section className="rounded-card border border-hairline bg-surface p-5 shadow-card" data-testid="verbgym-verb">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-title text-ink" lang="fr">{verb.inf}</h2>
            <p className="mt-0.5 text-[15px] text-ink-muted" lang="en">{verb.en} · {verb.level}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="quiet" size="sm" onClick={onBack}>Another verb</Button>
            <Button size="sm" onClick={onDrill} data-testid="verbgym-drill-verb">
              <Dumbbell size={14} aria-hidden="true" />
              Drill this verb
            </Button>
          </div>
        </div>
        <dl className="mt-4 grid gap-3 text-[14px] sm:grid-cols-3">
          <div className="rounded-control bg-surface-recessed p-3">
            <dt className="text-eyebrow uppercase text-ink-subtle">Helper verb</dt>
            <dd className="mt-1 font-semibold text-ink" lang="fr">{aux}</dd>
          </div>
          <div className="rounded-control bg-surface-recessed p-3">
            <dt className="text-eyebrow uppercase text-ink-subtle">Past participle</dt>
            <dd className="mt-1 font-semibold text-ink" lang="fr">{pp ? [pp.answer, ...pp.alts].join(', ') : '—'}</dd>
          </div>
          <div className="rounded-control bg-surface-recessed p-3">
            <dt className="text-eyebrow uppercase text-ink-subtle">Present participle</dt>
            <dd className="mt-1 font-semibold text-ink" lang="fr">{prp ? prp.answer : '—'}</dd>
          </div>
        </dl>
        {note && <p className="mt-3 text-[14px] leading-[1.5] text-ink-muted">{note}</p>}
        {family.length > 0 && <p className="mt-1 text-[14px] text-ink-muted">Same pattern: <span lang="fr" className="font-semibold text-ink">{family.join(', ')}</span>.</p>}
        {!voiceOk && <p className="mt-2 text-[13px] text-ink-subtle">This device has no French voice, so the lines cannot be played.</p>}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {forms.map(f => (
          <section key={f} className="rounded-card border border-hairline bg-surface p-4 shadow-card">
            <h3 className="text-[15px] font-semibold text-ink">
              {FORM_INFO[f].fr} <span className="text-[13px] font-normal text-ink-subtle">· {FORM_INFO[f].en}</span>
            </h3>
            <div className="mt-2">
              <TenseTable verb={verb} form={f} onSpeak={voiceOk ? text => void speaker.speak(text) : undefined} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
