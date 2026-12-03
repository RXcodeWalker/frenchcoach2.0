/**
 * The IB DP French B learner profile (ibdp §2 rule 3, §10): the level (SL/HL) and the exam session
 * the learner will sit, from which the guide edition is resolved. Pure: no React, storage or network.
 * Local only, like the learner track — never synced.
 */
// Deep imports on purpose: AppContext (startup) imports this file, so it must not pull in the whole IB data set.
import {
  compareSessions,
  editionForSession,
  sourcedEditionForSession,
  type ExamSession,
  type GuideEditionId,
  type SessionSeries,
} from '../../domain/ibdp/editions';
import type { Level } from '../../domain/ibdp/course';

export type ExamProgramme = 'igcse0520' | 'ibdp';
export const DEFAULT_EXAM_PROGRAMME: ExamProgramme = 'igcse0520';

export type IbdpLevel = Level;

export interface IbdpProfile {
  level: IbdpLevel;
  session: ExamSession;
}

const MIN_YEAR = 2020;
const MAX_YEAR = 2100;

export function parseExamProgramme(raw: unknown): ExamProgramme {
  return raw === 'ibdp' ? 'ibdp' : DEFAULT_EXAM_PROGRAMME;
}

/** Strict: anything not exactly a valid profile is `null` (so bad storage falls back to "not set"). */
export function parseIbdpProfile(raw: unknown): IbdpProfile | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const { level, session } = raw as { level?: unknown; session?: unknown };
  if (level !== 'SL' && level !== 'HL') return null;
  if (typeof session !== 'object' || session === null || Array.isArray(session)) return null;
  const { series, year } = session as { series?: unknown; year?: unknown };
  if (series !== 'may' && series !== 'november') return null;
  if (typeof year !== 'number' || !Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) return null;
  return { level, session: { series: series as SessionSeries, year } };
}

/**
 * App rule (not an IB fact): May of year Y counts as past from 1 June Y, November Y from 1 December Y.
 * Options run from the next session not yet past through the November of (current year + 3).
 */
export function isSessionPast(session: ExamSession, now: Date): boolean {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-based
  if (year !== session.year) return year > session.year;
  return session.series === 'may' ? month >= 5 : month >= 11;
}

export function ibdpSessionOptions(now: Date): ExamSession[] {
  const year = now.getFullYear();
  const out: ExamSession[] = [];
  for (let y = year; y <= year + 3; y++) {
    for (const series of ['may', 'november'] as const) {
      const session = { series, year: y };
      if (!isSessionPast(session, now)) out.push(session);
    }
  }
  return out.sort(compareSessions);
}

/** True for an exam-track learner on the IB programme (Junior is a different track and wins elsewhere). */
export function isIbLearner(state: { learnerTrack: string; examProgramme?: ExamProgramme }): boolean {
  return state.learnerTrack === 'exam' && state.examProgramme === 'ibdp';
}

export type IbdpReadiness =
  | { status: 'ready'; edition: 'LB2020' }
  | { status: 'not-covered'; edition: GuideEditionId | null };

/** `ready` only when the session's guide edition is transcribed; otherwise never 2020 content. */
export function ibdpReadiness(profile: IbdpProfile): IbdpReadiness {
  const sourced = sourcedEditionForSession(profile.session);
  if (sourced) return { status: 'ready', edition: sourced };
  return { status: 'not-covered', edition: editionForSession(profile.session) };
}

export function formatSession(session: ExamSession): string {
  return `${session.series === 'may' ? 'May' : 'November'} ${session.year}`;
}

/** The IB's own French names for the levels are NM (niveau moyen) and NS (niveau supérieur). */
export function levelLabel(level: IbdpLevel, french = false): string {
  if (!french) return level;
  return level === 'SL' ? 'NM' : 'NS';
}

export const sessionKey = (s: ExamSession): string => `${s.series}-${s.year}`;
