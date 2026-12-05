/**
 * ItemView — one Paper 2 listening question, rendered per kind (`ibdp §6`): one choice per option item,
 * choose-n-true capped at its marks, gap-fill input with a "three words at most" hint. French fields
 * carry `lang="fr"` and no spell-check (the exam allows no aids).
 */
import type { ListeningItem, ListeningText } from '../../../data/ibdp/listeningTypes';
import { BOTH_LABEL, pickCap, type ItemAnswer } from './session';

interface Props {
  item: ListeningItem;
  text: ListeningText;
  number: number;
  value: ItemAnswer | undefined;
  onChange: (value: ItemAnswer) => void;
}

const LETTERS = ['A', 'B', 'C'];
const optionClass = (on: boolean) =>
  `flex min-h-11 w-full items-start gap-3 rounded-control border px-3 py-2 text-left transition-colors duration-state ease-smooth ${on ? 'border-action bg-track' : 'border-hairline-strong hover:bg-track'}`;
const inputClass = 'min-h-11 w-full rounded-control border border-hairline-strong bg-surface px-3 text-body-base text-ink';

export function ItemView({ item, text, number, value, onChange }: Props) {
  const marksNote = item.marks > 1 ? ` · ${item.marks} marks` : '';
  const legendId = `${item.id}-q`;
  const head = (content: string) => (
    <p id={legendId} lang="fr" className="text-body-base font-semibold text-ink">
      <span className="text-ink-muted">{number}. </span>{content}
      {marksNote && <span className="text-body-s font-normal text-ink-muted">{marksNote}</span>}
    </p>
  );

  switch (item.kind) {
    case 'short-answer':
      return (
        <div className="flex flex-col gap-2" data-testid={`item-${item.id}`}>
          {head(item.prompt)}
          <input
            type="text"
            lang="fr"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            aria-labelledby={legendId}
            className={inputClass}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            data-testid={`answer-${item.id}`}
          />
          <p className="text-body-s text-ink-muted">Answer in French, in a few words.</p>
        </div>
      );
    case 'gap-fill': {
      const [before, after = ''] = item.sentence.split('___');
      return (
        <div className="flex flex-col gap-2" data-testid={`item-${item.id}`}>
          <p className="text-body-base text-ink"><span className="text-ink-muted">{number}. </span><span lang="fr">{before}</span></p>
          <input
            type="text"
            lang="fr"
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            aria-label={`Gap ${number}: at most three words`}
            className={inputClass}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            data-testid={`answer-${item.id}`}
          />
          {after.trim() !== '' && <p lang="fr" className="text-body-base text-ink">{after}</p>}
          <p className="text-body-s text-ink-muted">At most three words, taken from the audio. The word must fit the gap.</p>
        </div>
      );
    }
    case 'multiple-choice-abc':
      return (
        <div className="flex flex-col gap-2" role="radiogroup" aria-labelledby={legendId} data-testid={`item-${item.id}`}>
          {head(item.stem)}
          {item.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={value === i}
              onClick={() => onChange(i)}
              className={optionClass(value === i)}
              data-testid={`option-${item.id}-${i}`}
            >
              <span className="font-semibold text-ink">{LETTERS[i]}</span>
              <span lang="fr" className="text-body-base text-ink">{opt}</span>
            </button>
          ))}
        </div>
      );
    case 'who-says-what': {
      const choices: { id: string; label: string }[] = [
        ...text.speakers.map((s) => ({ id: s.id, label: s.label })),
        { id: 'both', label: BOTH_LABEL },
      ];
      return (
        <div className="flex flex-col gap-2" role="radiogroup" aria-labelledby={legendId} data-testid={`item-${item.id}`}>
          {head(item.statement)}
          <div className="flex flex-wrap gap-2">
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={value === c.id}
                onClick={() => onChange(c.id)}
                className={`${optionClass(value === c.id)} !w-auto`}
                data-testid={`option-${item.id}-${c.id}`}
              >
                <span lang="fr" className="text-body-base text-ink">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }
    case 'choose-n-true': {
      const picked = Array.isArray(value) ? (value as readonly number[]) : [];
      const cap = pickCap(item);
      const full = picked.length >= cap;
      const toggle = (i: number) => {
        if (picked.includes(i)) onChange(picked.filter((p) => p !== i));
        else if (!full) onChange([...picked, i].sort((a, b) => a - b));
      };
      return (
        <fieldset className="flex flex-col gap-2" data-testid={`item-${item.id}`}>
          <legend className="text-body-base font-semibold text-ink">
            <span className="text-ink-muted">{number}. </span>Choose the {cap} true statements.
            <span className="text-body-s font-normal text-ink-muted"> · {cap} marks</span>
          </legend>
          <p className="text-body-s text-ink-muted" aria-live="polite" data-testid={`picked-${item.id}`}>
            {picked.length} of {cap} chosen{full ? ' — untick one to change your choice.' : '.'}
          </p>
          {item.statements.map((st, i) => {
            const on = picked.includes(i);
            return (
              <button
                key={i}
                type="button"
                role="checkbox"
                aria-checked={on}
                aria-disabled={!on && full}
                onClick={() => toggle(i)}
                className={`${optionClass(on)} ${!on && full ? 'opacity-60' : ''}`}
                data-testid={`option-${item.id}-${i}`}
              >
                <span className="w-6 shrink-0 text-ink-muted">{i + 1}</span>
                <span lang="fr" className="text-body-base text-ink">{st}</span>
              </button>
            );
          })}
        </fieldset>
      );
    }
  }
}
