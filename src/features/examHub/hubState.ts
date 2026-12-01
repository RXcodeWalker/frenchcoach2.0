/**
 * What the Exam Hub keeps (`/exam/hub`): the ticks on its checklist, and the
 * ticks the app makes for the learner from what they have already done.
 *
 * The manual ticks are one local, per-account map of item id → true. They are
 * never synced and never sent anywhere. The automatic ones are derived on every
 * read from the session history, the exam guide's seen flag and the coach
 * profile's exam date — nothing is stored for them, so they can't go stale.
 */
import { STORAGE_KEYS, storageGet, storageSet } from '../../services/persistence/storage';
import { getSessionHistory } from '../../services/analytics/analyticsService';
import { getCoachProfile } from '../../services/coach/coachProfileService';
import { hasSeenExamGuide } from '../examGuide/guideSeen';
import type { AutoCheck } from './hubContent';

export type ChecklistTicks = Record<string, true>;

export function getChecklistTicks(): ChecklistTicks {
  const stored = storageGet<ChecklistTicks | null>(STORAGE_KEYS.examHubChecklist, null);
  if (!stored || typeof stored !== 'object') return {};
  const out: ChecklistTicks = {};
  for (const [id, v] of Object.entries(stored)) if (v === true) out[id] = true;
  return out;
}

/** Tick or untick one item; returns the new map. */
export function setChecklistTick(id: string, done: boolean): ChecklistTicks {
  const next = getChecklistTicks();
  if (done) next[id] = true;
  else delete next[id];
  storageSet(STORAGE_KEYS.examHubChecklist, next);
  return next;
}

export function clearChecklistTicks(): ChecklistTicks {
  storageSet(STORAGE_KEYS.examHubChecklist, {});
  return {};
}

/** What the learner has already done in the app, read fresh from their own history. */
export function readAutoChecks(): Record<AutoCheck, boolean> {
  const sessions = getSessionHistory();
  return {
    examDate: Boolean(getCoachProfile().examDate),
    guide: hasSeenExamGuide(),
    rolePlayDrill: sessions.some((s) => s.mode === 'story'),
    coachedExam: sessions.some((s) => s.mode === 'exam' && s.practiceOnly === true),
    examSim: sessions.some((s) => s.mode === 'exam' && s.practiceOnly !== true),
  };
}
