import { Star, X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { fill } from '../../components/motion/variants';
import { formatClock } from './scoring';

/** Earned stars out of three, readable as one label. */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span role="img" aria-label={`${value} of 3 stars`} className="inline-flex items-center gap-0.5">
      {[1, 2, 3].map(n => (
        <Star
          key={n}
          size={size}
          strokeWidth={1.75}
          aria-hidden="true"
          className={n <= value ? 'fill-current text-reward-text' : 'text-hairline-strong'}
        />
      ))}
    </span>
  );
}

/** Strikes used out of the allowed few: a ring each, crossed when spent. Never colour alone. */
export function Strikes({ used, total }: { used: number; total: number }) {
  return (
    <span role="img" aria-label={`${used} of ${total} strikes used`} className="inline-flex items-center gap-1" data-testid="strikes">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`flex h-5 w-5 items-center justify-center rounded-pill border ${i < used ? 'border-correction bg-correction-soft text-correction-text' : 'border-hairline-strong text-transparent'}`}
        >
          <X size={12} strokeWidth={2.5} />
        </span>
      ))}
    </span>
  );
}

/** The clock of a beat-the-clock round: a bar that drains and the time as numbers. */
export function ClockBar({ remainingMs, totalMs, paused = false }: { remainingMs: number; totalMs: number; paused?: boolean }) {
  const reduced = useReducedMotion();
  const share = Math.max(0, Math.min(1, remainingMs / totalMs));
  const low = remainingMs <= 10_000;
  return (
    <div className="flex items-center gap-3" data-testid="clock">
      <span className={`w-11 text-right font-numeral text-[15px] font-semibold ${low ? 'text-correction-text' : 'text-ink'}`} data-testid="clock-time">
        {formatClock(remainingMs)}
      </span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-pill bg-track" role="progressbar" aria-valuemin={0} aria-valuemax={Math.round(totalMs / 1000)} aria-valuenow={Math.ceil(remainingMs / 1000)} aria-label="Time left">
        <motion.div
          className={`h-full rounded-pill ${low ? 'bg-correction' : 'bg-progress'}`}
          initial={false}
          animate={{ width: `${share * 100}%` }}
          transition={reduced ? { duration: 0 } : fill(0)}
        />
      </div>
      {paused && <span className="text-[12px] text-ink-subtle">Paused while you read</span>}
    </div>
  );
}
