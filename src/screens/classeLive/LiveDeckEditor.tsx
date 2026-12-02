import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ClipboardList, CopyPlus, Mic, MousePointerClick, Play, Plus, Trash2, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { InlineAlert } from '../../components/auth/InlineAlert';
import { getDeck, hostErrorMessage, saveDeck } from '../../services/classeLive/liveApi';
import { getStarterDeck } from '../../features/classeLive/starterDecks';
import { cleanQuestion, deckProblems, LIMITS, questionProblem } from '../../features/classeLive/validate';
import { buildWordListQuestions, parseWordList, WORD_LIST_MODES, type WordListMode } from '../../features/classeLive/wordList';
import { GameSetup, type DeckToPlay } from '../../features/classeLive/host/GameSetup';
import { LETTERS } from '../../features/classeLive/parts';
import type { LiveQuestion } from '../../features/classeLive/types';

const FIELD =
  'w-full rounded-control border border-hairline-strong bg-surface px-3 text-body-base text-ink placeholder:text-ink-subtle focus:border-action focus:outline-none';

/** An editable question keeps the accepted answers as typed lines. */
type Draft = LiveQuestion & { key: number };

let nextKey = 1;
const withKey = (q: LiveQuestion): Draft => ({ ...q, key: nextKey++ });
const blankChoice = (): Draft => withKey({ kind: 'choice', prompt: '', choices: ['', ''], answer: 0 });
const blankSay = (): Draft => withKey({ kind: 'say', prompt: '', accept: [''] });

/** `/teach/live/deck/:deckId` (`new`, or a saved deck's id). `?copy=<starter id>`, `?from=list`. */
export function LiveDeckEditor() {
  const { deckId = 'new' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const isNew = deckId === 'new';
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [showList, setShowList] = useState(params.get('from') === 'list');
  const [playing, setPlaying] = useState<DeckToPlay | null>(null);
  const [showProblems, setShowProblems] = useState(false);

  useEffect(() => {
    if (isNew) {
      const starter = getStarterDeck(params.get('copy') ?? '');
      if (starter) {
        setTitle(`${starter.title} (my copy)`.slice(0, LIMITS.title));
        setQuestions(starter.questions.slice(0, LIMITS.questions).map(withKey));
      } else if (params.get('from') !== 'list') {
        setQuestions([blankChoice()]);
      }
      return;
    }
    let live = true;
    getDeck(deckId)
      .then((d) => {
        if (!live) return;
        if (!d) {
          setError('That deck isn’t yours or no longer exists.');
        } else {
          setTitle(d.title);
          setQuestions(d.questions.map(withKey));
        }
        setLoading(false);
      })
      .catch((err) => {
        if (live) {
          setError(hostErrorMessage(err));
          setLoading(false);
        }
      });
    return () => {
      live = false;
    };
  }, [deckId, isNew, params]);

  const cleaned = useMemo(() => questions.map((q) => cleanQuestion(q)), [questions]);
  const problems = deckProblems(cleaned);
  const titleOk = title.trim().length > 0 && title.trim().length <= LIMITS.title;

  const update = (key: number, next: LiveQuestion) => {
    setSaved(false);
    setQuestions((all) => all.map((q) => (q.key === key ? { ...next, key } : q)));
  };
  const move = (i: number, by: -1 | 1) => {
    setSaved(false);
    setQuestions((all) => {
      const j = i + by;
      if (j < 0 || j >= all.length) return all;
      const out = [...all];
      [out[i], out[j]] = [out[j], out[i]];
      return out;
    });
  };

  const save = async (): Promise<boolean> => {
    setShowProblems(true);
    if (!titleOk || problems.length > 0) {
      setError(!titleOk ? 'Give the deck a title.' : 'Some questions need fixing — see the notes in red.');
      return false;
    }
    setBusy(true);
    setError(null);
    try {
      const deck = await saveDeck({ id: isNew ? undefined : deckId, title, questions: cleaned });
      setSaved(true);
      if (isNew) navigate(`/teach/live/deck/${deck.id}`, { replace: true });
      return true;
    } catch (err) {
      setError(hostErrorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="text-body-s text-ink-muted">Loading…</p>;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <div>
        <p className="text-eyebrow uppercase text-ink-subtle">{isNew ? 'New deck' : 'Edit deck'}</p>
        <label className="mt-2 flex flex-col gap-2">
          <span className="text-label text-ink">Title</span>
          <input
            className={`${FIELD} h-12 text-subtitle`}
            value={title}
            maxLength={LIMITS.title}
            placeholder="e.g. Year 10 — Holidays vocab"
            onChange={(e) => {
              setTitle(e.target.value);
              setSaved(false);
            }}
          />
        </label>
      </div>

      {showList ? (
        <WordListPanel
          onAdd={(added) => {
            setSaved(false);
            setQuestions((all) => [...all.filter((q) => q.prompt.trim() || questionProblem(q) === null), ...added.map(withKey)].slice(0, LIMITS.questions));
            setShowList(false);
          }}
          onClose={() => setShowList(false)}
        />
      ) : (
        <div>
          <Button variant="secondary" onClick={() => setShowList(true)}>
            <ClipboardList size={16} aria-hidden="true" /> Add from a word list
          </Button>
        </div>
      )}

      <ol className="flex flex-col gap-4">
        {questions.map((q, i) => (
          <QuestionEditor
            key={q.key}
            index={i}
            total={questions.length}
            question={q}
            problem={showProblems ? questionProblem(cleanQuestion(q)) : null}
            onChange={(next) => update(q.key, next)}
            onMove={(by) => move(i, by)}
            onDuplicate={() => {
              setSaved(false);
              setQuestions((all) => [...all.slice(0, i + 1), withKey(cleanQuestion(q)), ...all.slice(i + 1)].slice(0, LIMITS.questions));
            }}
            onDelete={() => {
              setSaved(false);
              setQuestions((all) => all.filter((x) => x.key !== q.key));
            }}
          />
        ))}
      </ol>

      {questions.length < LIMITS.questions && (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setQuestions((all) => [...all, blankChoice()])}>
            <Plus size={16} aria-hidden="true" /> Tap question
          </Button>
          <Button variant="secondary" onClick={() => setQuestions((all) => [...all, blankSay()])}>
            <Plus size={16} aria-hidden="true" /> Say-it question
          </Button>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-surface">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <p className="text-body-s text-ink-muted" aria-live="polite">
            {error ? <span className="text-correction-text">{error}</span> : saved ? 'Saved.' : `${questions.length} of ${LIMITS.questions} questions`}
          </p>
          <div className="flex items-center gap-3">
            <Button variant="quiet" onClick={() => navigate('/teach/live')}>Back</Button>
            <Button variant="secondary" onClick={() => void save()} loading={busy}>Save</Button>
            <Button
              onClick={async () => {
                if (await save()) setPlaying({ title: title.trim(), questions: cleaned, source: 'deck' });
              }}
              disabled={busy}
            >
              <Play size={16} aria-hidden="true" /> Save and play
            </Button>
          </div>
        </div>
      </div>
      {error && !questions.length && <InlineAlert>{error}</InlineAlert>}
      <GameSetup deck={playing} onClose={() => setPlaying(null)} />
    </div>
  );
}

function WordListPanel({ onAdd, onClose }: { onAdd: (questions: LiveQuestion[]) => void; onClose: () => void }) {
  const [text, setText] = useState('');
  const [frenchFirst, setFrenchFirst] = useState(true);
  const [mode, setMode] = useState<WordListMode>('mix');
  const { pairs, skipped } = useMemo(() => parseWordList(text, frenchFirst), [text, frenchFirst]);
  const built = useMemo(() => buildWordListQuestions(pairs, mode), [pairs, mode]);
  return (
    <section className="flex flex-col gap-4 rounded-card border border-action bg-surface p-4" aria-label="Add from a word list">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-section text-ink">Paste a word list</h2>
          <p className="text-body-s text-ink-muted">
            One word or phrase per line, French and English split by <span className="font-numeral">=</span>, a dash, a
            semicolon or a tab (a column copied from a spreadsheet works).
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close the word list" className="inline-flex h-10 w-10 items-center justify-center rounded-control text-ink-subtle hover:bg-track hover:text-ink">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <textarea
        className={`${FIELD} min-h-[180px] py-3 font-numeral`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={'la plage = the beach\nle billet = the ticket\nune valise = a suitcase\nla gare = the station'}
        spellCheck={false}
        aria-label="Word list"
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Segmented
          label="Which side is French"
          value={frenchFirst ? 'fr' : 'en'}
          onChange={(v) => setFrenchFirst(v === 'fr')}
          options={[
            { id: 'fr', label: 'French on the left' },
            { id: 'en', label: 'English on the left' },
          ]}
        />
        <Segmented
          label="Kind of questions"
          value={mode}
          onChange={setMode}
          options={WORD_LIST_MODES.map((m) => ({ id: m.id, label: m.label }))}
        />
      </div>
      <p className="text-body-s text-ink-muted">{WORD_LIST_MODES.find((m) => m.id === mode)?.hint}</p>
      {pairs.length > 0 && (
        <div className="rounded-control bg-surface-recessed px-3 py-2 text-body-s text-ink">
          {pairs.length} {pairs.length === 1 ? 'pair' : 'pairs'} found — first: <span className="font-semibold">{pairs[0].french}</span> = {pairs[0].english}
          {skipped.length > 0 && <span className="text-correction-text"> · {skipped.length} line{skipped.length === 1 ? '' : 's'} without a separator skipped (“{skipped[0].slice(0, 40)}”)</span>}
          {pairs.length > LIMITS.questions && <span className="text-ink-muted"> · only the first {LIMITS.questions} are used</span>}
        </div>
      )}
      <div>
        <Button onClick={() => onAdd(built)} disabled={built.length === 0}>
          Add {built.length || ''} {built.length === 1 ? 'question' : 'questions'}
        </Button>
      </div>
    </section>
  );
}

interface QuestionEditorProps {
  index: number;
  total: number;
  question: LiveQuestion;
  problem: string | null;
  onChange: (q: LiveQuestion) => void;
  onMove: (by: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function QuestionEditor({ index, total, question: q, problem, onChange, onMove, onDuplicate, onDelete }: QuestionEditorProps) {
  const iconBtn = 'inline-flex h-10 w-10 items-center justify-center rounded-control text-ink-subtle hover:bg-track hover:text-ink disabled:text-hairline-strong disabled:hover:bg-transparent';
  const setKind = (kind: 'choice' | 'say') => {
    if (kind === q.kind) return;
    if (kind === 'say') {
      onChange({ kind: 'say', prompt: q.prompt, accept: q.kind === 'choice' && q.choices[q.answer]?.trim() ? [q.choices[q.answer]] : [''], note: q.note });
    } else {
      onChange({ kind: 'choice', prompt: q.prompt, choices: q.kind === 'say' ? [q.accept[0] ?? '', ''] : ['', ''], answer: 0, note: q.note });
    }
  };
  return (
    <li className={`flex flex-col gap-4 rounded-card border bg-surface p-4 ${problem ? 'border-correction' : 'border-hairline'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-label text-ink-muted">Question {index + 1}</span>
        <div className="flex items-center gap-1">
          <div className="w-[220px]">
            <Segmented
              label={`Question ${index + 1} type`}
              value={q.kind}
              height={36}
              onChange={setKind}
              options={[
                { id: 'choice', label: <span className="inline-flex items-center gap-1"><MousePointerClick size={14} aria-hidden="true" /> Tap</span> },
                { id: 'say', label: <span className="inline-flex items-center gap-1"><Mic size={14} aria-hidden="true" /> Say it</span> },
              ]}
            />
          </div>
          <button type="button" className={iconBtn} onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move up"><ArrowUp size={16} aria-hidden="true" /></button>
          <button type="button" className={iconBtn} onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Move down"><ArrowDown size={16} aria-hidden="true" /></button>
          <button type="button" className={iconBtn} onClick={onDuplicate} aria-label="Duplicate"><CopyPlus size={16} aria-hidden="true" /></button>
          <button type="button" className={`${iconBtn} hover:text-correction-text`} onClick={onDelete} aria-label="Delete question"><Trash2 size={16} aria-hidden="true" /></button>
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-label text-ink">{q.kind === 'say' ? 'What to say (usually the English)' : 'Question'}</span>
        <input className={`${FIELD} h-11`} value={q.prompt} maxLength={LIMITS.prompt} onChange={(e) => onChange({ ...q, prompt: e.target.value })} placeholder={q.kind === 'say' ? 'I have a sister.' : 'la plage'} />
      </label>

      {q.kind === 'choice' ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-label text-ink">Choices — tick the right one</legend>
          {q.choices.map((choice, ci) => (
            <div key={ci} className="flex items-center gap-2">
              <label className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-hairline-strong">
                <input
                  type="radio"
                  name={`answer-${index}`}
                  checked={q.answer === ci}
                  onChange={() => onChange({ ...q, answer: ci })}
                  aria-label={`Choice ${LETTERS[ci]} is right`}
                  className="h-4 w-4 accent-[var(--action)]"
                />
              </label>
              <input
                className={`${FIELD} h-11 ${q.answer === ci ? 'border-progress' : ''}`}
                value={choice}
                maxLength={LIMITS.choice}
                aria-label={`Choice ${LETTERS[ci]}`}
                placeholder={`Choice ${LETTERS[ci]}`}
                onChange={(e) => onChange({ ...q, choices: q.choices.map((c, k) => (k === ci ? e.target.value : c)) })}
              />
              {q.choices.length > 2 && (
                <button
                  type="button"
                  className={iconBtn}
                  aria-label={`Remove choice ${LETTERS[ci]}`}
                  onClick={() => {
                    const choices = q.choices.filter((_, k) => k !== ci);
                    const answer = q.answer === ci ? 0 : q.answer > ci ? q.answer - 1 : q.answer;
                    onChange({ ...q, choices, answer });
                  }}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          {q.choices.length < LIMITS.maxChoices && (
            <div>
              <Button size="sm" variant="quiet" onClick={() => onChange({ ...q, choices: [...q.choices, ''] })}>
                <Plus size={14} aria-hidden="true" /> Add a choice
              </Button>
            </div>
          )}
        </fieldset>
      ) : (
        <label className="flex flex-col gap-1.5">
          <span className="text-label text-ink">Accepted answers — one per line</span>
          <textarea
            className={`${FIELD} min-h-[88px] py-2`}
            value={q.accept.join('\n')}
            onChange={(e) => onChange({ ...q, accept: e.target.value.split('\n').slice(0, LIMITS.maxAccept) })}
            placeholder={'J’ai une sœur.'}
            spellCheck={false}
          />
          <span className="text-caption text-ink-subtle">
            Capitals, accents and punctuation don’t matter; every other letter does. Add a line for each other way of saying it —
            and the digits form for numbers (“J’ai 15 ans”), as phones often write numbers that way.
          </span>
        </label>
      )}

      <label className="flex flex-col gap-1.5">
        <span className="text-label text-ink">Note after the answer (optional)</span>
        <input className={`${FIELD} h-11`} value={q.note ?? ''} maxLength={LIMITS.note} onChange={(e) => onChange({ ...q, note: e.target.value })} placeholder="e.g. Sœur is feminine: une sœur." />
      </label>

      {problem && <p className="text-body-s text-correction-text">{problem}</p>}
    </li>
  );
}
