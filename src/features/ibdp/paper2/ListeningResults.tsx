/**
 * ListeningResults — the results of a Paper 2 listening sitting (`ibdp §6`): per item ✓/✗, the learner's
 * answer, the model answer, the reason in plain English, the revealed transcript with the matching audio line
 * highlighted, the total on THIS APP's answer key, and the speakers' accents. No grade, no band, no prediction.
 */
import { Check, X } from 'lucide-react';
import { THEMES } from '../../../domain/ibdp';
import type { ListeningText } from '../../../data/ibdp/listeningTypes';
import { answerText, answerLines, modelText, reasonText, type ItemOutcome, type SetOutcome } from './session';

export const LISTENING_HONESTY_NOTE =
  "This total counts this app's own answer key, which follows the IB's published marking rules for listening (wording with the same meaning is accepted, spelling slips are forgiven unless they change the meaning). It is not an IB mark and not a grade, and a human examiner may judge an unusual answer differently.";
export const IB_NOT_AFFILIATED = 'Not affiliated with or endorsed by the International Baccalaureate.';

const themeFr = (id: string) => THEMES.find((t) => t.id === id)?.french.name ?? id;

function Outcome({ o, text, number }: { o: ItemOutcome; text: ListeningText; number: number }) {
  const full = o.verdict === 'right' && o.marks >= o.max;
  const none = o.marks === 0;
  const Icon = full ? Check : X;
  const tone = full ? 'text-progress-text' : none ? 'text-correction-text' : 'text-reward-text';
  const mark = o.max > 1 ? `${o.marks} of ${o.max}` : full ? 'Correct' : 'Not correct';
  return (
    <li className="rounded-control border border-hairline-strong p-3" data-testid={`result-${o.item.id}`} data-verdict={full ? 'right' : none ? 'wrong' : 'partly'}>
      <p className={`flex items-center gap-2 text-label ${tone}`}>
        <Icon size={16} aria-hidden="true" />
        <span>Question {number}: {mark}</span>
      </p>
      <dl className="mt-2 flex flex-col gap-1 text-body-s">
        <div>
          <dt className="inline text-ink-muted">Your answer: </dt>
          <dd lang="fr" className="inline text-ink" data-testid={`result-answer-${o.item.id}`}>{answerText(o.item, text, o.answer)}</dd>
        </div>
        <div>
          <dt className="inline text-ink-muted">Model answer: </dt>
          <dd lang="fr" className="inline text-ink" data-testid={`result-model-${o.item.id}`}>{modelText(o.item, text)}</dd>
        </div>
      </dl>
      <p className="mt-1 text-body-s text-ink-muted" data-testid={`result-reason-${o.item.id}`}>{reasonText(o.reason)}</p>
    </li>
  );
}

export function ListeningResults({ outcome }: { outcome: SetOutcome }) {
  return (
    <div className="flex flex-col gap-4" data-testid="listening-results">
      <section className="surface rounded-card p-5" aria-label="Your total">
        <p className="text-title text-ink" data-testid="listening-total">{outcome.marks} of {outcome.max} on this app's answer key</p>
        <p className="mt-2 text-body-s text-ink-muted" data-testid="listening-honesty">{LISTENING_HONESTY_NOTE}</p>
      </section>

      {outcome.texts.map(({ text, outcomes }, ti) => {
        const highlight = new Map<number, string[]>();
        outcomes.forEach((o) => {
          for (const li of answerLines(text, o.item)) highlight.set(li, [...(highlight.get(li) ?? []), o.item.id]);
        });
        const numberOf = (id: string) => outcomes.findIndex((o) => o.item.id === id) + 1;
        return (
          <section key={text.id} className="surface rounded-card p-5" aria-label={`Text ${ti + 1} results`} data-testid={`results-text-${text.id}`}>
            <p className="text-label text-ink-muted" lang="fr">Texte {ti + 1} · {themeFr(text.themeId)}</p>
            <p className="mt-1 text-body-s text-ink-muted">{text.appForm} — {text.appEn}</p>
            <ul className="mt-3 flex flex-col gap-3">
              {outcomes.map((o, i) => <Outcome key={o.item.id} o={o} text={text} number={i + 1} />)}
            </ul>
            <details className="mt-4" data-testid={`transcript-${text.id}`}>
              <summary className="cursor-pointer text-label text-ink-muted">Show the transcript</summary>
              <ol className="mt-2 flex flex-col gap-1">
                {text.lines.map((line, li) => {
                  const hit = highlight.get(li);
                  const who = text.speakers.find((s) => s.id === line.speaker)?.label ?? line.speaker;
                  return (
                    <li
                      key={li}
                      className={`rounded-control px-2 py-1 text-body-s ${hit ? 'border border-action bg-track' : ''}`}
                      data-testid={`transcript-line-${text.id}-${li}`}
                      data-highlight={hit ? 'true' : undefined}
                    >
                      <span lang="fr" className="font-semibold text-ink">{who} : </span>
                      <span lang="fr" className="text-ink">{line.text}</span>
                      {hit && <span className="block text-ink-muted">Answers question {hit.map(numberOf).join(', ')}.</span>}
                    </li>
                  );
                })}
              </ol>
            </details>
            <p className="mt-3 text-body-s text-ink-muted" data-testid={`accents-${text.id}`}>
              Who you heard:{' '}
              {text.speakers.map((s, i) => (
                <span key={s.id}>{i > 0 ? '; ' : ''}<span lang="fr">{s.label}</span> — <span lang="fr">{s.appAccent}</span></span>
              ))}
              .
            </p>
          </section>
        );
      })}
    </div>
  );
}
