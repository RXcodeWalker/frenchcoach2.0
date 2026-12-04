/**
 * The HL extract library screen (ibdp §7, §11): two works (title, author), extracts pasted per work with a live
 * word count, edit/delete, and the public-domain demo works as a session-only choice. Edits go to the per-account
 * `extractStore` (not AppState; kept out of startup); nothing here is synced or sent. The demo works are never written
 * to the library. A save that did not stick (full storage, another tab changed things) keeps the form open with its text.
 */
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { DEMO_EXTRACTS, DEMO_WORKS } from '../../data/ibdp/demoExtracts';
import {
  ADVISED_WORDS, MAX_AUTHOR_CHARS, MAX_EXTRACTS_PER_WORK, MAX_LABEL_CHARS, MAX_TITLE_CHARS, MAX_WORDS, MAX_WORKS, MIN_WORDS,
  cleanExtractText, wordCount, type IbdpExtractLibrary, type IbdpWork,
} from './extracts';
import { extractTextProblem, extractsOf } from './extractsView';
import { addLibraryExtract, addLibraryWork, removeLibraryExtract, removeLibraryWork, updateLibraryExtract, updateLibraryWork } from './extractStore';
import { newIbdpId } from './ibdpApi';

export const LIBRARY_COPY = {
  rule: 'Extracts must come from the two literary works you studied in class, and those works must have been written in French originally.',
  device: 'Your extracts stay on this device. They are used only to run this practice: the one extract you choose is sent with your oral so the examiner can talk about it, and nothing is shared or synced.',
  rehearse: 'Practise with other passages from your works, not the extract your teacher has chosen for your exam: the real oral must not be rehearsed.',
  saveFailed: 'Couldn’t save this on this device. Your text is still here.',
  noShip: 'This app does not include extracts from set works, because most of them are still in copyright. You paste your own.',
} as const;

const field = 'w-full rounded-control border border-hairline-strong bg-surface p-3 text-body-base text-ink';

const SaveAlert = ({ testId }: { testId: string }) => <p role="alert" className="text-body-s text-ink" data-testid={testId}>{LIBRARY_COPY.saveFailed}</p>;

function WorkForm({ initial, onSave, onCancel, label }: { initial?: IbdpWork; onSave: (w: IbdpWork) => boolean; onCancel?: () => void; label: string }) {
  const [failed, setFailed] = useState(false);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [author, setAuthor] = useState(initial?.author ?? '');
  const ok = title.trim().length > 0 && author.trim().length > 0;
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok) return;
        const saved = onSave({ id: initial?.id ?? newIbdpId(), title: title.trim(), author: author.trim() });
        setFailed(!saved);
        if (saved && !initial) { setTitle(''); setAuthor(''); }
      }}
    >
      <label className="text-body-s text-ink-muted">Title of the work
        <input lang="fr" value={title} maxLength={MAX_TITLE_CHARS} onChange={(e) => setTitle(e.target.value)} className={`mt-1 ${field}`} data-testid="lib-work-title" />
      </label>
      <label className="text-body-s text-ink-muted">Author
        <input lang="fr" value={author} maxLength={MAX_AUTHOR_CHARS} onChange={(e) => setAuthor(e.target.value)} className={`mt-1 ${field}`} data-testid="lib-work-author" />
      </label>
      {failed && <SaveAlert testId="lib-work-save-failed" />}
      <div className="flex gap-2">
        <Button type="submit" disabled={!ok} data-testid="lib-work-save">{label}</Button>
        {onCancel && <Button type="button" variant="quiet" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

function ExtractForm({ workId, initial, onDone }: { workId: string; initial?: { id: string; label: string; text: string }; onDone: () => void }) {
  const [failed, setFailed] = useState(false);
  const [label, setLabel] = useState(initial?.label ?? '');
  const [text, setText] = useState(initial?.text ?? '');
  const n = wordCount(text);
  const problem = text.trim() ? extractTextProblem(text) : null;
  const ok = text.trim() !== '' && problem === null;
  return (
    <form
      className="mt-3 flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok) return;
        const extract = { id: initial?.id ?? newIbdpId(), workId, label: label.trim(), text: cleanExtractText(text) };
        const saved = (initial ? updateLibraryExtract : addLibraryExtract)(extract);
        setFailed(!saved);
        if (!saved) return;
        setLabel('');
        setText('');
        onDone();
      }}
    >
      <label className="text-body-s text-ink-muted">Short label (optional)
        <input lang="fr" value={label} maxLength={MAX_LABEL_CHARS} onChange={(e) => setLabel(e.target.value)} className={`mt-1 ${field}`} data-testid={`lib-extract-label-${workId}`} />
      </label>
      <label className="text-body-s text-ink-muted">Paste the extract
        <textarea lang="fr" rows={8} value={text} onChange={(e) => setText(e.target.value)} className={`mt-1 ${field}`} data-testid={`lib-extract-text-${workId}`} />
      </label>
      <p className={`text-body-s ${problem ? 'text-ink' : 'text-ink-subtle'}`} role="status" data-testid={`lib-extract-count-${workId}`}>
        {n} {n === 1 ? 'word' : 'words'} · accepted: {MIN_WORDS}–{MAX_WORDS}, about {ADVISED_WORDS} is best
      </p>
      {problem && <p className="text-body-s text-ink" role="alert" data-testid={`lib-extract-error-${workId}`}>{problem}</p>}
      {failed && <SaveAlert testId={`lib-extract-save-failed-${workId}`} />}
      <div className="flex gap-2">
        <Button type="submit" disabled={!ok} data-testid={`lib-extract-save-${workId}`}>{initial ? 'Save changes' : 'Add this extract'}</Button>
        {(initial || text) && <Button type="button" variant="quiet" onClick={() => { setLabel(''); setText(''); onDone(); }}>Cancel</Button>}
      </div>
    </form>
  );
}

function WorkCard({ lib, work }: { lib: IbdpExtractLibrary; work: IbdpWork }) {
  const [editingWork, setEditingWork] = useState(false);
  const [editingExtract, setEditingExtract] = useState<string | null>(null);
  const [confirmWork, setConfirmWork] = useState(false);
  const [confirmExtract, setConfirmExtract] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [removeFailed, setRemoveFailed] = useState(false);
  const list = extractsOf(lib, work.id);
  const full = list.length >= MAX_EXTRACTS_PER_WORK;
  return (
    <section className="surface rounded-card p-5" aria-label={work.title} data-testid={`lib-work-${work.id}`}>
      {editingWork ? (
        <WorkForm initial={work} label="Save work" onSave={(w) => { const ok = updateLibraryWork(w); if (ok) setEditingWork(false); return ok; }} onCancel={() => setEditingWork(false)} />
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 lang="fr" className="text-title text-ink">{work.title}</h3>
            <p lang="fr" className="text-body-s text-ink-muted">{work.author}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setEditingWork(true)} data-testid={`lib-work-edit-${work.id}`}>Edit</Button>
            {confirmWork ? (
              <Button size="sm" variant="destructive" onClick={() => setRemoveFailed(!removeLibraryWork(work.id))} data-testid={`lib-work-delete-confirm-${work.id}`}>Remove it and its extracts</Button>
            ) : (
              <Button size="sm" variant="quiet" onClick={() => setConfirmWork(true)} data-testid={`lib-work-delete-${work.id}`}>Remove</Button>
            )}
          </div>
        </div>
      )}

      {removeFailed && <div className="mt-3"><SaveAlert testId={`lib-remove-failed-${work.id}`} /></div>}
      <ul className="mt-4 flex flex-col gap-3" aria-label={`Extracts from ${work.title}`}>
        {list.map((e, i) => (
          <li key={e.id} className="rounded-control surface-recessed p-3" data-testid={`lib-extract-${e.id}`}>
            {editingExtract === e.id ? (
              <ExtractForm workId={work.id} initial={e} onDone={() => setEditingExtract(null)} />
            ) : (
              <>
                <p lang="fr" className="text-label text-ink">{e.label || `Extract ${i + 1}`} <span className="text-ink-subtle">· {wordCount(e.text)} words</span></p>
                <p lang="fr" className="mt-1 line-clamp-2 text-body-s text-ink-muted">{e.text}</p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setEditingExtract(e.id)} data-testid={`lib-extract-edit-${e.id}`}>Edit</Button>
                  {confirmExtract === e.id ? (
                    <Button size="sm" variant="destructive" onClick={() => { setRemoveFailed(!removeLibraryExtract(e.id)); setConfirmExtract(null); }} data-testid={`lib-extract-delete-confirm-${e.id}`}>Remove this extract</Button>
                  ) : (
                    <Button size="sm" variant="quiet" onClick={() => setConfirmExtract(e.id)} data-testid={`lib-extract-delete-${e.id}`}>Remove</Button>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      {full ? (
        <p className="mt-3 text-body-s text-ink-subtle">This work has {MAX_EXTRACTS_PER_WORK} extracts, the most the library holds. Remove one to add another.</p>
      ) : adding || list.length === 0 ? (
        <ExtractForm workId={work.id} onDone={() => setAdding(false)} />
      ) : (
        <Button className="mt-3" size="sm" variant="secondary" onClick={() => setAdding(true)} data-testid={`lib-extract-new-${work.id}`}>Add another extract</Button>
      )}
    </section>
  );
}

function DemoWorks() {
  return (
    <section className="surface rounded-card p-5" aria-label="Demo works" data-testid="lib-demo-panel">
      <h3 className="text-title text-ink">Demo works (public domain)</h3>
      <p className="mt-1 text-body-s text-ink-muted">Two works that are free to use, only so you can try the simulator. They are not your set works and are not saved to your library. Each extract was copied from Wikisource.</p>
      <ul className="mt-3 flex flex-col gap-3">
        {DEMO_WORKS.map((w) => (
          <li key={w.id} className="rounded-control surface-recessed p-3" data-testid={`demo-work-${w.id}`}>
            <p lang="fr" className="text-label text-ink">{w.title} · {w.author}</p>
            <ul className="mt-1 flex flex-col gap-1 text-body-s text-ink-muted">
              {DEMO_EXTRACTS.filter((e) => e.workId === w.id).map((e) => (
                <li key={e.id}>
                  <span lang="fr">{e.label}</span> ({wordCount(e.text)} words),{' '}
                  <a href={e.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline" data-testid={`demo-source-${e.id}`}>source on Wikisource</a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ExtractLibraryPanel({ library, demo, onDemo }: { library: IbdpExtractLibrary | null; demo: boolean; onDemo: (v: boolean) => void }) {
  const works = library?.works ?? [];
  return (
    <div className="flex flex-col gap-4" data-testid="extract-library">
      <div className="surface rounded-card p-5">
        <h2 className="text-title text-ink">Your two literary works</h2>
        <p className="mt-2 text-body-base text-ink-muted" data-testid="lib-copy">{LIBRARY_COPY.rule} {LIBRARY_COPY.noShip}</p>
        <p className="mt-2 text-body-base text-ink-muted" data-testid="lib-rehearse">{LIBRARY_COPY.rehearse}</p>
        <p className="mt-2 text-body-s text-ink-subtle" data-testid="lib-device">{LIBRARY_COPY.device}</p>
      </div>

      {demo ? (
        <>
          <DemoWorks />
          <div><Button variant="secondary" onClick={() => onDemo(false)} data-testid="lib-demo-off">Use my own works instead</Button></div>
        </>
      ) : (
        <>
          {library && works.map((w) => <WorkCard key={w.id} lib={library} work={w} />)}
          {works.length < MAX_WORKS && (
            <section className="surface rounded-card p-5" aria-label="Add a work" data-testid="lib-add-work">
              <h3 className="text-title text-ink">{works.length === 0 ? 'Add your first work' : 'Add your second work'}</h3>
              <div className="mt-3">
                <WorkForm label="Add this work" onSave={(w) => addLibraryWork(w)} />
              </div>
            </section>
          )}
          <div><Button variant="secondary" onClick={() => onDemo(true)} data-testid="lib-demo-on">Try the demo works</Button></div>
        </>
      )}
    </div>
  );
}
