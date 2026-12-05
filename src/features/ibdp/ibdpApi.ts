/**
 * IB DP French B — the oral Part 3 drill's calls to the backend (`backend/routers/ibdp_oral.py`):
 * one examiner turn, the end-of-discussion feedback, and transcription with `purpose: 'ibdp_oral'`
 * (its own `ibdp_oral_transcribe` quota). Types mirror the router's request/response models.
 *
 * Auth, the guest allowance and the dev/prod base URL come from `apiClient`; this file only adds the
 * IB request/response shapes and maps a failure to a kind the screen can say something honest about.
 * It never touches the 0520 feedback path (ADR 0019).
 */
import type { Level, ThemeId } from '../../domain/ibdp';
import { AuthRequiredError, isAuthRequiredError } from '../../lib/authToken';
import { ConsentRequiredError } from '../../lib/consentRequired';
import { ApiHttpError, TranscribeHttpError, apiPostJson, transcribeAudio, type TranscribeAudioResult } from '../../services/api/apiClient';

export type OralSpeaker = 'examiner' | 'candidate';
export interface OralLine { speaker: OralSpeaker; text: string }
/** A line of the full-oral transcript: tagged with the part it was said in (`/feedback` part `full`). */
export interface OralPartLine extends OralLine { part: 'part2' | 'part3' }

/** The chosen visual stimulus as the backend takes it: its theme and the app's own description of the image. */
export interface OralStimulusBody { theme_id: ThemeId; description: string; place: string }

/** The HL extract the learner chose, as the backend takes it (`OralExtract`: title ≤120, author ≤80, text ≤3,000). Never stored there. */
export interface OralExtractBody { work_title: string; author: string; text: string }

export type OralMove = 'follow_up' | 'rephrase' | 'extend' | 'new_theme' | 'close';

export interface OralTurnRequest {
  turn_id: string;
  level: Level;
  part: 'part2' | 'part3';
  /** Omitted for HL part2 (a literary extract has no course theme). */
  theme_id?: ThemeId;
  opening_question: string;
  history: OralLine[];
  candidate_transcript: string;
  elapsed_sec: number;
  themes_covered: ThemeId[];
  wrap_up: boolean;
  /** Required for part2; in the simulator's part3 it names the theme Parts 1–2 already covered. */
  stimulus?: OralStimulusBody;
  /** HL instead of `stimulus` (the backend refuses the wrong one for the level): required for part2; in part3 it says the oral began from literature. */
  extract?: OralExtractBody;
  /** The Part 1 transcript (at most 3,000 characters). */
  presentation?: string;
}

export interface OralTurnResponse {
  reply: string;
  move: OralMove;
  theme_id: ThemeId;
  source: string;
}

export interface OralFeedbackRequest {
  request_id: string;
  level: Level;
  /** `part3` is the drill; `full` is the simulator (SL on a stimulus, HL on an extract) (every transcript line tagged with its part). */
  part: 'part3' | 'full';
  edition: 'LB2020';
  transcript: Array<OralLine | OralPartLine>;
  duration_sec: number;
  themes_covered: ThemeId[];
  /** `full` only (all three required there): */
  stimulus?: OralStimulusBody;
  /** HL's `full` needs `extract` (not `stimulus`) and `presentation`. */
  extract?: OralExtractBody;
  presentation?: string;
  durations?: { presentation_sec: number; part2_sec: number; part3_sec: number };
}

/** One criterion's practice mark out of its maximum. */
export interface IbdpCriterionMark { mark: number; max: number }
export type IbdpMarks = Record<string, IbdpCriterionMark>;

/** Strict, defensive parse: anything that is not a non-empty map of `{mark, max}` with 0 <= mark <= max (finite, max > 0) is null. */
export function parseIbdpMarks(raw: unknown): IbdpMarks | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out: IbdpMarks = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') return null;
    const { mark, max } = v as { mark?: unknown; max?: unknown };
    if (typeof mark !== 'number' || typeof max !== 'number' || !Number.isFinite(mark) || !Number.isFinite(max) || max <= 0 || mark < 0 || mark > max) return null;
    out[id] = { mark, max };
  }
  return Object.keys(out).length > 0 ? out : null;
}

/** Only a real boolean counts; anything else is "not calibrated known" (null). */
export function parseMarksCalibrated(raw: unknown): boolean | null {
  return typeof raw === 'boolean' ? raw : null;
}

function normaliseMarks<T extends { marks?: unknown; marks_calibrated?: unknown }>(res: T): T {
  return { ...res, marks: parseIbdpMarks(res.marks), marks_calibrated: parseMarksCalibrated(res.marks_calibrated) };
}

export interface OralEvidence { quote: string; why: string }

export interface OralCriterionFeedback {
  criterion: 'A' | 'B1' | 'B2' | 'C';
  status: 'banded' | 'insufficient_evidence';
  /** Opaque key into the sourced descriptors (`bandByKey`); null when `insufficient_evidence`. */
  band_key: string | null;
  evidence: OralEvidence[];
  next_step: string;
  /** `full` only: which part(s) of the oral this criterion is judged from. */
  part_scope?: string;
}

/** `full` at SL only (guide p.44); null at HL, which has no such rule. */
export interface OralCulturalLink { present: boolean; quote: string | null }

export interface OralFeedbackResponse {
  edition: string;
  scope_note: string;
  criteria: OralCriterionFeedback[];
  coaching: string;
  cultural_link?: OralCulturalLink | null;
  /** Per-criterion practice marks (owner decision 2026-12-05), or null. Use `parseIbdpMarks` on anything read from the wire. */
  marks: IbdpMarks | null;
  /** True only once a passed, owner-approved calibration record backs the marks; false/null: show the uncalibrated label. */
  marks_calibrated?: boolean | null;
  measures?: Record<string, unknown>;
  guardrails_applied?: unknown[];
  model_used: string;
}

// ── Paper 1 writing studio (`backend/routers/ibdp_writing.py`) ─────────────────────────────────

/** The task the learner answered and the text type they chose (`WritingTask`: prompt ≤900, text_type_name ≤60). */
export interface Paper1TaskBody { id: string; theme_id: ThemeId; prompt: string; text_type_id: string; text_type_name: string }

export interface Paper1FeedbackRequest {
  request_id: string;
  level: Level;
  edition: 'LB2020';
  task: Paper1TaskBody;
  /** At most 6,000 characters. */
  response: string;
  elapsed_sec: number;
}

export type Paper1Aspect = 'context' | 'purpose' | 'audience' | 'text_type';
export type Paper1Verdict = 'met' | 'partly' | 'missed' | 'unclear';
export interface Paper1TaskFitItem { verdict: Paper1Verdict; quote: string | null; why: string }

export interface Paper1CriterionFeedback {
  criterion: 'A' | 'B' | 'C';
  status: 'banded' | 'insufficient_evidence';
  /** Opaque key into the sourced descriptors (`bandByKey`); null when `insufficient_evidence`. */
  band_key: string | null;
  evidence: OralEvidence[];
  next_step: string;
}

export interface Paper1Measures {
  words: number;
  range: { min: number; max: number };
  inside_range: boolean;
  paragraphs: number;
  [more: string]: unknown;
}

export interface Paper1FeedbackResponse {
  edition: string;
  scope_note: string;
  measures: Paper1Measures;
  task_fit: Record<Paper1Aspect, Paper1TaskFitItem>;
  /** True when context, purpose or audience was missed: the UI quotes the guide's p.35 note above the criteria. */
  context_note: boolean;
  criteria: Paper1CriterionFeedback[];
  coaching: string;
  /** Per-criterion practice marks (owner decision 2026-12-05), or null. */
  marks: IbdpMarks | null;
  marks_calibrated?: boolean | null;
  guardrails_applied?: unknown[];
  /** `none` when the response was not judged (too short, not French): no call, no charge. */
  model_used: string;
}

export type IbdpApiErrorKind = 'sign_in' | 'guest_limit' | 'consent' | 'daily_limit' | 'rate_limited' | 'not_covered' | 'unavailable';

const GUEST_MESSAGE = 'You have used today’s free guest practice. Sign in to keep going.';

export class IbdpApiError extends Error {
  constructor(readonly kind: IbdpApiErrorKind, message: string) {
    super(message);
    this.name = 'IbdpApiError';
  }
}

/** Only these are worth a "Try again"; a limit or a sign-in needs something else. */
export const isRetryableIbdpError = (kind: IbdpApiErrorKind): boolean => kind === 'rate_limited' || kind === 'unavailable';

/** A cap or sign-in wall mid-discussion: what was said so far can still go to feedback (if feedback has allowance). */
export const isLimitIbdpError = (kind: IbdpApiErrorKind): boolean => kind === 'daily_limit' || kind === 'guest_limit' || kind === 'sign_in';

export const newIbdpId = (): string => crypto.randomUUID();

function detailCode(body: string | undefined): string | null {
  try {
    const parsed = JSON.parse(body ?? '') as { detail?: { error?: unknown } };
    return typeof parsed.detail?.error === 'string' ? parsed.detail.error : null;
  } catch {
    return null;
  }
}

/** Maps any failure to an `IbdpApiError`; the screen never sees a raw status. */
export function mapIbdpError(err: unknown): IbdpApiError {
  if (err instanceof IbdpApiError) return err;
  if (isAuthRequiredError(err) || err instanceof AuthRequiredError) return new IbdpApiError('sign_in', err instanceof Error ? err.message : 'Sign in to continue.');
  if (err instanceof ConsentRequiredError) return new IbdpApiError('consent', 'A parent or guardian needs to confirm before you can use the microphone.');
  if (err instanceof ApiHttpError) {
    const code = detailCode(err.body);
    if (err.status === 429) {
      if (code === 'guest_limit_reached') return new IbdpApiError('guest_limit', GUEST_MESSAGE);
      return code === 'daily_quota_reached'
        ? new IbdpApiError('daily_limit', 'You have used today’s IB practice allowance. It resets at midnight India time.')
        : new IbdpApiError('rate_limited', 'Too many requests just now. Wait a moment and try again.');
    }
    if (err.status === 422 && code === 'edition_not_covered') return new IbdpApiError('not_covered', 'Your exam session’s guide edition is not covered yet.');
  }
  return new IbdpApiError('unavailable', 'The AI examiner could not be reached. Check your connection and try again.');
}

async function call<T>(path: string, body: unknown, timeoutMs: number): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await apiPostJson<T>(path, body, controller.signal);
  } catch (err) {
    throw mapIbdpError(err);
  } finally {
    clearTimeout(timer);
  }
}

/** One examiner turn. 45 s: above the backend's own 40 s provider limit (AI_PROVIDER_TIMEOUT_SEC). */
export function ibdpOralTurn(req: OralTurnRequest): Promise<OralTurnResponse> {
  return call<OralTurnResponse>('/api/ibdp/oral/turn', req, 45_000);
}

/** The end-of-oral feedback: the backend runs one or two judge calls under one grant, so it is slower than a turn. */
export function ibdpOralFeedback(req: OralFeedbackRequest): Promise<OralFeedbackResponse> {
  return call<OralFeedbackResponse>('/api/ibdp/oral/feedback', req, 60_000).then(normaliseMarks);
}

/** The Paper 1 feedback: the backend runs two judge calls under one grant, so it is slower than a turn. */
export function ibdpPaper1Feedback(req: Paper1FeedbackRequest): Promise<Paper1FeedbackResponse> {
  return call<Paper1FeedbackResponse>('/api/ibdp/writing/feedback', req, 60_000).then(normaliseMarks);
}

/** Whisper's reading of one candidate turn; failures are mapped like the other two calls. */
export async function ibdpTranscribe(
  audio: Blob,
  transcribe: (a: Blob, lang: string, o: Parameters<typeof transcribeAudio>[2]) => Promise<TranscribeAudioResult> = transcribeAudio,
): Promise<string> {
  try {
    const result = await transcribe(audio, 'fr', { purpose: 'ibdp_oral' });
    if (result.source === 'transcription-unavailable') throw new IbdpApiError('unavailable', 'Transcription is unavailable right now.');
    return result.text.trim();
  } catch (err) {
    // A daily-cap 429 carries no Retry-After; a rate-limit 429 does.
    if (err instanceof TranscribeHttpError && err.status === 429 && err.retryAfterS === null) {
      throw new IbdpApiError('daily_limit', 'You have used today’s IB speech-recognition allowance. You can type your answer instead.');
    }
    throw mapIbdpError(err);
  }
}
