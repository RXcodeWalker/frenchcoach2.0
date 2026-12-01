import { useState } from 'react';
import { motion } from 'framer-motion';
import type { TopicArea } from '../../data/exam/bank/types';
import type { TopicAreaInfo } from '../../features/examHub/hubContent';

/** The five topic areas as a row of letters; the picked one opens its sub-topics and what each can cover. */
export function TopicAreaPicker({ areas }: { areas: readonly TopicAreaInfo[] }) {
  const [selected, setSelected] = useState<TopicArea>('A');
  const area = areas.find((a) => a.area === selected) ?? areas[0];
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Topic areas" className="grid grid-cols-5 gap-2">
        {areas.map((a) => {
          const on = a.area === selected;
          return (
            <button
              key={a.area}
              type="button"
              onClick={() => setSelected(a.area)}
              aria-pressed={on}
              aria-label={`Area ${a.area}: ${a.name}`}
              data-testid={`hub-area-${a.area}`}
              className={`flex flex-col items-center gap-0.5 rounded-card border px-1 py-3 transition-colors duration-state ease-smooth
                ${on ? 'border-action bg-action text-action-ink' : 'border-hairline bg-surface text-ink hover:border-hairline-strong'}`}
            >
              <span className="font-numeral text-subtitle">{a.area}</span>
              <span className={`text-caption ${on ? 'text-action-ink' : 'text-ink-subtle'}`}>Conv. {a.conversation}</span>
            </button>
          );
        })}
      </div>
      <motion.div
        key={area.area}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col gap-3 rounded-card border border-hairline surface-recessed p-4"
        data-testid={`hub-area-detail-${area.area}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-title text-ink">
            <span className="font-numeral">{area.area}</span> · {area.name}
          </h3>
          <span className="text-caption text-ink-subtle">
            Can be the topic of conversation <span className="font-numeral">{area.conversation}</span>
          </span>
        </div>
        <ul className="flex flex-col gap-2">
          {area.subTopics.map((s) => (
            <li key={s.name} className="flex flex-col gap-0.5 rounded-control border border-hairline bg-surface px-3 py-2.5">
              <span className="text-label text-ink">{s.name}</span>
              {s.examples && <span className="text-body-s text-ink-muted [text-wrap:pretty]">e.g. {s.examples}</span>}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
