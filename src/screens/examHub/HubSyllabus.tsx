import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import {
  LEVEL_NOTE,
  QUALIFICATION_FACTS,
  SPEAKING_OBJECTIVES,
  SPEAKING_SKILLS,
  STRUCTURES_NOTE,
  STRUCTURE_GROUPS,
  TENSES,
  papersFor,
  topicAreasFor,
  type PaperId,
  type PaperInfo,
  type SyllabusCycle,
} from '../../features/examHub/hubContent';
import { TopicAreaPicker } from './HubTopics';
import { Bullets, SourceTag } from './HubBits';

type View = 'papers' | 'topics' | 'language' | 'speaking';

const VIEWS = [
  { id: 'papers', label: 'Papers' },
  { id: 'topics', label: 'Topics' },
  { id: 'language', label: 'Language' },
  { id: 'speaking', label: 'Speaking skills' },
];

/**
 * The syllabus explorer: the four papers, the five topic areas, the language
 * the syllabus lists, and what Paper 3 sets out to test. One panel at a time.
 */
export function HubSyllabus({ cycle }: { cycle: SyllabusCycle }) {
  const [view, setView] = useState<View>('papers');
  return (
    <div className="flex flex-col gap-4" data-testid="hub-syllabus">
      <Tabs tabs={VIEWS} value={view} onChange={(id) => setView(id as View)} />
      <div role="tabpanel" aria-label={VIEWS.find((v) => v.id === view)?.label} className="flex flex-col gap-4" data-testid={`hub-view-${view}`}>
        {view === 'papers' && <PapersPanel cycle={cycle} />}
        {view === 'topics' && <TopicsPanel cycle={cycle} />}
        {view === 'language' && <LanguagePanel />}
        {view === 'speaking' && <SpeakingPanel />}
      </div>
    </div>
  );
}

// ── Papers ───────────────────────────────────────────────────────────────────

function PapersPanel({ cycle }: { cycle: SyllabusCycle }) {
  const papers = papersFor(cycle);
  const [selected, setSelected] = useState<PaperId>('p3');
  const paper = papers.find((p) => p.id === selected) ?? papers[2];
  return (
    <>
      <p className="text-body-base text-ink-muted [text-wrap:pretty]">
        Every candidate takes all four papers, and each is worth a quarter of the qualification. Tap a paper to see how it is built.
      </p>
      <div role="group" aria-label="The four papers" className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {papers.map((p) => {
          const on = p.id === selected;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p.id)}
              aria-pressed={on}
              data-testid={`hub-paper-${p.id}`}
              className={`flex flex-col items-start gap-0.5 rounded-card border p-3 text-left transition-colors duration-state ease-smooth
                ${on ? 'border-action bg-action-soft' : 'border-hairline bg-surface hover:border-hairline-strong'}`}
            >
              <span className={`text-caption ${p.id === 'p3' ? 'font-semibold text-action-text' : 'text-ink-subtle'}`}>
                Paper <span className="font-numeral">{p.number}</span>
                {p.id === 'p3' ? ' · trained here' : ''}
              </span>
              <span className="text-section text-ink">{p.name}</span>
              <span className="text-caption text-ink-muted">
                <span className="font-numeral">{p.marks}</span> marks · <span className="font-numeral">{p.weight}</span>%
              </span>
            </button>
          );
        })}
      </div>
      <PaperDetail key={`${cycle}-${paper.id}`} paper={paper} />
      <div className="flex flex-col gap-2 rounded-card border border-hairline bg-surface p-4">
        <h3 className="text-section text-ink">Across the qualification</h3>
        <Bullets items={QUALIFICATION_FACTS} />
        <SourceTag>{cycle === '2028-2030' ? 'Syl 2028–2030 p.9, p.15, p.28–31' : 'Syl 2025–2027 p.9, p.15, p.50–52'}</SourceTag>
      </div>
    </>
  );
}

function PaperDetail({ paper }: { paper: PaperInfo }) {
  const navigate = useNavigate();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-4 rounded-card border border-hairline surface-recessed p-4"
      data-testid={`hub-paper-detail-${paper.id}`}
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-title text-ink">
            Paper <span className="font-numeral">{paper.number}</span> · {paper.name}
          </h3>
          <span className="text-body-s text-ink-muted">
            <span className="font-numeral">{paper.marks}</span> marks · <span className="font-numeral">{paper.weight}</span>% of the qualification
          </span>
        </div>
        <p className="text-body-base text-ink">{paper.skill}.</p>
        <p className="text-body-s text-ink-muted">
          {paper.length} · {paper.assessed}
        </p>
        <p className="text-body-s text-ink-muted">{paper.format}.</p>
      </div>

      <ul className="flex flex-col gap-2" aria-label={`How Paper ${paper.number} is built`}>
        {paper.tasks.map((t) => (
          <li key={t.label} className="flex flex-col gap-1.5 rounded-control border border-hairline bg-surface p-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-label text-ink">{t.label}</span>
              <span className="font-numeral text-label text-ink">{t.marks} marks</span>
            </div>
            <span className="block h-1 overflow-hidden rounded-pill bg-track" aria-hidden="true">
              <span className="block h-full rounded-pill bg-action" style={{ width: `${(t.marks / paper.marks) * 100}%` }} />
            </span>
            <span className="text-body-s text-ink-muted [text-wrap:pretty]">{t.detail}</span>
          </li>
        ))}
      </ul>

      <Bullets items={paper.notes} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SourceTag>{`Syl p.${paper.page}`}</SourceTag>
        {paper.id === 'p3' && (
          <Button variant="secondary" size="sm" onClick={() => navigate('/exam')} data-testid="hub-paper-practise">
            Practise Paper 3 <ArrowRight size={16} aria-hidden="true" />
          </Button>
        )}
      </div>
    </motion.div>
  );
}

// ── Topics ───────────────────────────────────────────────────────────────────

function TopicsPanel({ cycle }: { cycle: SyllabusCycle }) {
  return (
    <>
      <p className="text-body-base text-ink-muted [text-wrap:pretty]">
        The syllabus has five topic areas. The speaking test’s first conversation is on one sub-topic from Area A or B, and the
        second on one sub-topic from Area C, D or E. You are told each topic only when the examiner announces it.
      </p>
      <TopicAreaPicker areas={topicAreasFor(cycle)} />
      <p className="text-body-s text-ink-muted [text-wrap:pretty]">
        The syllabus gives its sub-topics and their examples as a guide “only”: they are not “prescriptive or exhaustive”, so a
        conversation can touch things not written here.
      </p>
      <SourceTag>Syl p.14; TN p.3</SourceTag>
    </>
  );
}

// ── Language ─────────────────────────────────────────────────────────────────

function LanguagePanel() {
  const [open, setOpen] = useState<string>(TENSES[1].id);
  const tense = TENSES.find((t) => t.id === open) ?? TENSES[0];
  return (
    <>
      <p className="text-body-base text-ink-muted [text-wrap:pretty]">{STRUCTURES_NOTE}</p>
      <div className="flex flex-col gap-3">
        <h3 className="text-section text-ink">Seven tenses to be ready for</h3>
        <div role="group" aria-label="Tenses in the syllabus" className="flex flex-wrap gap-2">
          {TENSES.map((t) => {
            const on = t.id === open;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setOpen(t.id)}
                aria-pressed={on}
                data-testid={`hub-tense-${t.id}`}
                className={`rounded-pill border px-3 py-1.5 text-label transition-colors duration-state ease-smooth
                  ${on ? 'border-action bg-action-soft text-action-text' : 'border-hairline bg-surface text-ink-muted hover:border-hairline-strong'}`}
              >
                {t.name}
              </button>
            );
          })}
        </div>
        <motion.div key={tense.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-1 rounded-card border border-hairline surface-recessed p-4" data-testid="hub-tense-detail">
          <p className="text-section text-ink">{tense.name}</p>
          <p className="text-body-s text-ink-muted">{tense.use}</p>
          <p className="text-body-l text-ink" lang="fr">
            {tense.example}
          </p>
        </motion.div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {STRUCTURE_GROUPS.map((g) => (
          <div key={g.title} className="flex flex-col gap-2 rounded-card border border-hairline bg-surface p-4">
            <h3 className="text-section text-ink">{g.title}</h3>
            {g.receptive && <p className="text-caption text-ink-subtle">Listed as “receptive”: you need to understand it, not use it.</p>}
            <Bullets items={g.items} />
          </div>
        ))}
      </div>
      <SourceTag>Syl p.25–26</SourceTag>
    </>
  );
}

// ── Speaking skills ──────────────────────────────────────────────────────────

function SpeakingPanel() {
  return (
    <>
      <p className="text-body-base text-ink-muted [text-wrap:pretty]">
        Speaking is assessed against five objectives. Your teacher’s mark scheme turns them into the marks you see in the app:
        the role play, Communication and Quality of Language.
      </p>
      <ol className="flex flex-col gap-2">
        {SPEAKING_OBJECTIVES.map((o) => (
          <li key={o.id} className="flex gap-3 rounded-card border border-hairline bg-surface p-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-action-soft font-numeral text-label text-action-text">{o.id}</span>
            <span className="self-center text-body-s text-ink [text-wrap:pretty]">{o.text}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-2 rounded-card border border-hairline bg-surface p-4">
        <h3 className="text-section text-ink">What you should be able to do</h3>
        <Bullets items={SPEAKING_SKILLS} />
      </div>
      <p className="text-body-s text-ink-muted [text-wrap:pretty]">{LEVEL_NOTE}</p>
      <SourceTag>Syl p.7, p.10, p.12–13</SourceTag>
    </>
  );
}
