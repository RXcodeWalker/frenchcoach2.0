import { useState } from 'react';
import { motion } from 'framer-motion';
import { Segmented } from '../../components/ui/Segmented';
import { ruleGroups, type RuleGroupId, type SyllabusCycle } from '../../features/examHub/hubContent';
import { SourceTag } from './HubBits';

const LABELS: Record<RuleGroupId, string> = {
  before: 'Before',
  during: 'During',
  examiner: 'If you’re stuck',
  after: 'After',
};

/** The rules Cambridge sets for the speaking test, grouped by when they bite. */
export function HubRules({ cycle }: { cycle: SyllabusCycle }) {
  const groups = ruleGroups(cycle);
  const [selected, setSelected] = useState<RuleGroupId>('before');
  const group = groups.find((g) => g.id === selected) ?? groups[0];
  return (
    <div className="flex flex-col gap-4" data-testid="hub-rules">
      <Segmented<RuleGroupId>
        label="When the rules apply"
        value={selected}
        onChange={setSelected}
        options={groups.map((g) => ({ id: g.id, label: LABELS[g.id] }))}
        testIdPrefix="hub-rules"
      />
      <motion.div key={`${cycle}-${group.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-title text-ink">{group.title}</h3>
          <p className="text-body-s text-ink-muted">{group.blurb}</p>
        </div>
        <ul className="flex flex-col gap-2">
          {group.rules.map((r) => (
            <li key={r.id} className="flex flex-col gap-1.5 rounded-card border border-hairline bg-surface p-4" data-testid={`hub-rule-${r.id}`}>
              <span className="text-section text-ink">{r.title}</span>
              <span className="text-body-s text-ink-muted [text-wrap:pretty]">{r.body}</span>
              <SourceTag>{r.source}</SourceTag>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
