import type { FeedbackV2, Question, SkillContext, GeneratedScenario, AIEngine, EngineMetadata, DifficultyTier, UnscoredReason, CoachingIssue, TranscriptSpan, MiniLesson, Severity, IssueCategory } from '../../types';
import type { ChangeAnnotation } from '../../domain/learn/feedback/buildChanges';
import { captureError, track } from '../telemetry/telemetryService';
import { quotaCodeFromBody, quotaFeatureForPath, trackQuotaHit } from '../telemetry/quotaHit';
import { evaluate as offlineEvaluate } from '../coaching/coachService';
import { DEFAULT_DIFFICULTY } from '../../utils/difficultyConfig';
import { resolveFeatureStatus } from '../../config/featureFlags';
import { buildSkillContext } from '../coaching/diagnosticEngine';
import { demandsVersion as LEARN_DEMANDS_VERSION } from '../../data/learn/demandsManifest';
import { filterCoachFeedback, type CoachInputMode } from '../../domain/learn/feedback/filterCoachFeedback';
import { cleanFollowUpQuestion } from '../../domain/learn/feedback/followUpQuestion';
import { classifyTier, buildTier0Result, buildTier1LocalResult } from '../coaching/responseTier';
import { buildDemandSignals, buildRequestDepth } from './feedbackRequestHints';
import { applyQualityGate } from '../coaching/qualityGate';
import { validateBackendFeedback, SchemaValidationError } from './feedbackSchema';
import {
  EXAMINER_FEEDBACK_PROMPT_VERSION,
  getGroundedExaminerFeedback,
  type ExaminerFeedback,
  type ExaminerFeedbackProfile,
  type ExaminerTurnKind,
} from '../coaching/examinerFeedback';
import type { CandidateInputMode, RecognitionSegment } from '../../domain/igcse/stt/types';
import { ConsentRequiredError, isConsentRequiredBody } from '../../lib/consentRequired';
import { getWarmupPhase, noteBackendReachable } from './backendWarmup';
import { NoScoreInFeedbackError, computeOverall } from '../../domain/scoring';
import type { LearnMarkingScheme } from '../../domain/learn/marking/markingLevel';
import { homeworkRequestHeader } from '../../features/homework/homeworkContext';
import { AuthRequiredError, GUEST_LIMIT_MESSAGE, checkGuestAttempt, guestAiEnabled, guestHasFreeAttempt, getAccessToken, isAuthRequiredError, requireAuthHeader } from '../../lib/authToken';

/**
 * engineMeta.failoverReason set when the offline evaluator ran because nobody
 * is signed in — as opposed to a network/provider failure. The UI compares
 * against this exact string to pick the right explanation (a guest has a
 * perfectly good connection, so "you're offline" would be a lie).
 */
export const SIGNED_OUT_FEEDBACK_REASON = 'Sign in to get AI feedback — offline evaluation was used instead.';

// Prod: same-origin '/api/*' proxied to the backend by Vercel (see vercel.json)
// to avoid CORS. Dev: call the backend directly.
const API_BASE = import.meta.env.PROD
  ? ''
  : ((import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000');

// Budgets must exceed the backend's own per-provider latency, or a provider that
// is working perfectly still reads as "timed out" here and gets skipped forever.
// Measured against prod: Gemini ~23s end-to-end (gemini-3.5-flash thinks before
// its first token), Groq ~2-5s. The 'groq' engine is the backend's open-model chat
// slot: Groq first, Featherless when Groq is rate-limited (backend lib/chat_client.py),
// and Featherless takes 9-20s for a full feedback — so 45s, above the backend's own
// per-call limit (AI_PROVIDER_TIMEOUT_SEC, 40s). 15s threw good Featherless answers away.
const ENGINE_TIMEOUT_MS: Record<AIEngine, number> = {
  gemini: 35000,
  groq: 45000,
  offline: 0,
};

// Extra budget granted only while backendWarmup is still trying to wake a
// sleeping Render instance. Without it, a request issued mid-boot burns the
// normal budget, reads as "engine timed out", and silently downgrades to the
// offline evaluator. Once warm-up settles either way the grace disappears, so a
// genuinely dead backend still fails fast.
const COLD_START_GRACE_MS = 45000;

// learn-marking (Design D): a request that opts into the ladder scheme is two
// backend calls — the feedback, then the level checklist, which may wait out
// Groq's per-minute token limit (backend LADDER_CHECK_TIMEOUT_SEC, 60 s).
// Without this, /v3 for a ladder request regularly outlived the 15 s Groq
// budget and Learn fell through to the offline evaluator.
export const LADDER_CHECK_GRACE_MS = 60000;

/**
 * Reliability plan §2.5: previously a bare fetch with no timeout at all.
 * All 3 current callers (generateScenario, roleplayTurn, getRoleplayTurn) are
 * latency-sensitive/blocking UI calls, none background/best-effort, so a
 * shared default timeout here is safe without risk to an unconsidered
 * background caller. Backend is on the same Render service as other
 * cold-start-prone endpoints, hence the generous budget.
 */
const POST_DEFAULT_TIMEOUT_MS = 40000;

/**
 * Phase 3 (AI-cost quota): these endpoints require auth server-side (main.py's
 * verify_jwt). Signed out — which guest mode is, permanently — there is no
 * token to send and the request can only come back 401, so this THROWS
 * AuthRequiredError rather than returning {} and letting a doomed request go
 * out. Callers turn that into offline evaluation or an honest "sign in"
 * message; see src/lib/authToken.ts.
 */
async function authHeader(): Promise<Record<string, string>> {
  // Homework (features/homework): while Learn is on a teacher-set topic, the backend
  // charges the assignment's own allowance instead of the daily answers — it reads
  // this header only on Learn feedback, and its RPC decides whether it applies.
  return { ...(await requireAuthHeader()), ...homeworkRequestHeader() };
}

/**
 * For the endpoints that accept a guest while guest access is on
 * (verify_user_or_guest: /api/generate-scenario and the allowance reads). Signed in, the token is sent so the account's own limits
 * apply; signed out, the header is simply omitted.
 */
async function optionalAuthHeader(): Promise<Record<string, string>> {
  const token = await getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * A 401 from an endpoint we *did* send a token to means the token was
 * rejected (revoked, or a refresh that failed) — same user-facing remedy as
 * having no token at all, so it surfaces as the same error type.
 */
function assertNotAuthFailure(path: string, status: number): void {
  if (status === 401 || status === 403) {
    throw new AuthRequiredError('Your session has expired. Sign in again to get AI feedback.');
  }
  void path;
}

/**
 * `requiresAuth` mirrors whether the endpoint is behind verify_jwt in
 * backend/main.py: true short-circuits a signed-out caller with
 * AuthRequiredError instead of spending a round-trip on a certain 401; false
 * (the default) keeps the endpoint usable in guest mode.
 */
async function post<T>(path: string, body: unknown, requiresAuth = false): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), POST_DEFAULT_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(requiresAuth ? await authHeader() : await optionalAuthHeader()),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(`API ${path} → timed out`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    trackQuotaHit(res.status, quotaFeatureForPath(path));
    assertNotAuthFailure(path, res.status);
    throw new Error(`API ${path} → ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/**
 * docs §9.1 trust boundary: the client sends only questionId + demandsVersion
 * (never the demand fields it has locally) so the backend resolves demands
 * against its own copy of the corpus — the client cannot declare its own
 * demands. Returns {} for a question with no demands, so requestBody stays
 * unchanged for legacy/un-inferred questions.
 */
function buildDemandIdentity(question: Question): { questionId?: string; demandsVersion?: string } {
  if (!question.demands) return {};
  return { questionId: question.id, demandsVersion: LEARN_DEMANDS_VERSION };
}

export async function generateScenario(description: string): Promise<GeneratedScenario> {
  return post<GeneratedScenario>('/api/generate-scenario', { description });
}

// Shape returned by the old Python backend /api/feedback
interface BackendFeedback {
  fluency?: number;
  scores?: { overall?: number; comm?: number; know?: number; acc?: number };
  grammar?: { critical?: unknown[]; polish?: unknown[] } | unknown[];
  vocabulary?: { basic?: string; upgrade?: string; example?: string; nuance?: string }[];
  style?: { label?: string; suggestion?: string }[];
  fillers?: { word?: string; count?: number }[];
  wordCount?: number;
  cefrLevel?: string;
  /** "offline_fallback" | "malformed_response" mark a response that was never really graded — see mapBackendFeedback. */
  providerStatus?: string;
}

// Provider-neutral transport contract — the backend's corrections[] item
// shape and the quoteSpans[] the server resolves against the canonical
// transcript. Kept separate from CoachingIssue/TranscriptSpan (the frontend
// domain types): this is the wire shape, mapBackendCorrections adapts it.
// feedbackSchema.ts's CorrectionSchema/QuoteSpanSchema is the runtime-validated
// twin of this shape; keep them in lockstep by hand — there is no shared source.
interface BackendCorrection {
  id?: string;
  severity?: string;
  label?: string;
  description?: string;
  explanation?: string;
  correction?: string;
  quote?: string;
  quoteContext?: string;
  tip?: string;
  priority?: number;
  lesson?: MiniLesson | null;
}

interface BackendQuoteSpan {
  correctionId?: string;
  start?: number;
  end?: number;
}

// changes[] wire shape (docs Stage 3) — the LLM's annotation over a diff the
// client computes itself; category is a loose string on the wire (mapped
// through toIssueCategory), never trusted as IssueCategory directly.
interface BackendChangeAnnotation {
  quote?: string;
  quoteContext?: string;
  category?: string;
  explanation?: string;
}

// Shape returned by /api/feedback/v2 or /api/feedback/v3 — superset of BackendFeedback
type BackendFeedbackV2 = BackendFeedback & Partial<FeedbackV2> & {
  provider?: string;
  providerAttempts?: { provider: string; success: boolean; error?: string }[];
  // Backend's per-provider failure detail when it fell back internally
  // (e.g. Gemini 429 quota → Groq). Without surfacing this a silent
  // Gemini→Groq fallback looks like "Gemini never works" with no reason.
  providerErrors?: { provider: string; type: string; message?: string }[];
  corrections?: BackendCorrection[];
  quoteSpans?: BackendQuoteSpan[];
  changes?: BackendChangeAnnotation[];
};

function logProviderAttempts(raw: BackendFeedbackV2, endpoint: string): void {
  // Surface any provider the backend tried and abandoned before the winner,
  // so a server-side Gemini→Groq fallback isn't invisible on the client.
  (raw.providerErrors ?? []).forEach(err => {
    console.warn(`[AI Feedback] ${err.provider} did not give a response — ${err.type}${err.message ? `: ${err.message}` : ''} (${endpoint})`);
  });

  const attempts = raw.providerAttempts;
  if (attempts && attempts.length > 0) {
    attempts.forEach(attempt => {
      if (attempt.success) {
        console.log(`[AI Feedback] ${attempt.provider} gave response (${endpoint})`);
      } else {
        console.warn(`[AI Feedback] ${attempt.provider} did not give a response — reason: ${attempt.error ?? 'unknown error'}`);
      }
    });
  } else {
    // Backend doesn't send providerAttempts yet — just log the winner
    console.log(`[AI Feedback] ${raw.provider ?? 'Unknown provider'} gave response (${endpoint})`);
  }
}

export { NoScoreInFeedbackError };

// Backend markers for "this attempt was never actually graded" — checked
// before and independently of scores/fluency, since a malformed response can
// still carry a real `fluency` number alongside missing `scores` (see
// Slice 7 plan: fluency and scores are supplied independently by the
// provider, nothing enforces consistency between them).
const UNSCORED_PROVIDER_STATUS: Record<string, UnscoredReason> = {
  offline_fallback: 'backend_offline_fallback',
  malformed_response: 'backend_malformed_response',
};

/**
 * Coach scores, each field from its real backend source: communication=comm,
 * language=know, accuracy=acc, fluency=raw.fluency. `overall` is the backend's
 * own if it sent one, else the equal-weight mean of whatever is present
 * (computeOverall — throws NoScoreInFeedbackError when nothing is). A missing
 * sub-score falls back to overall so the required fields stay numeric.
 */
function mapCoachScores(raw: Pick<BackendFeedback, 'scores' | 'fluency'>): FeedbackV2['scores'] {
  const communication = raw.scores?.comm;
  const language = raw.scores?.know;
  const accuracy = raw.scores?.acc;
  const fluency = raw.fluency;
  const overall = raw.scores?.overall ?? computeOverall({ communication, language, accuracy, fluency });
  return {
    overall,
    communication: communication ?? overall,
    language: language ?? overall,
    ...(accuracy !== undefined ? { accuracy } : {}),
    fluency: fluency ?? overall,
  };
}

export function mapBackendFeedback(raw: BackendFeedback): FeedbackV2 {
  const unscoredReason = raw.providerStatus ? UNSCORED_PROVIDER_STATUS[raw.providerStatus] : undefined;

  const grammar  = Array.isArray(raw.grammar)
    ? { critical: raw.grammar as FeedbackV2['grammar']['critical'], polish: [] }
    : { critical: (raw.grammar?.critical ?? []) as FeedbackV2['grammar']['critical'], polish: (raw.grammar?.polish ?? []) as FeedbackV2['grammar']['polish'] };

  if (unscoredReason) {
    return {
      scores: { overall: 0, communication: 0, language: 0, fluency: 0 },
      unscored: unscoredReason,
      grammar,
      vocabulary: (raw.vocabulary ?? []).map(v => ({ basic: v.basic ?? '', upgrade: v.upgrade ?? '', example: v.example, nuance: v.nuance })),
      style:      (raw.style      ?? []).map(s => ({ label: s.label ?? '', suggestion: s.suggestion ?? '' })),
      fillers:    (raw.fillers    ?? []).map(f => ({ word: f.word ?? '', count: f.count ?? 0 })),
      wordCount:  raw.wordCount ?? 0,
      cefrLevel:  raw.cefrLevel ?? 'A2',
      pronunciation: { score: null, issues: [] },
    };
  }

  return {
    scores: mapCoachScores(raw),
    grammar,
    vocabulary: (raw.vocabulary ?? []).map(v => ({ basic: v.basic ?? '', upgrade: v.upgrade ?? '', example: v.example, nuance: v.nuance })),
    style:      (raw.style      ?? []).map(s => ({ label: s.label ?? '', suggestion: s.suggestion ?? '' })),
    fillers:    (raw.fillers    ?? []).map(f => ({ word: f.word ?? '', count: f.count ?? 0 })),
    wordCount:  raw.wordCount ?? 0,
    cefrLevel:  raw.cefrLevel ?? 'A2',
    pronunciation: { score: null, issues: [] },
  };
}

/**
 * Single normalization seam (docs Stage 1) — validates the raw backend
 * payload, then maps + merges the *parsed* result rather than the raw one,
 * so every `.nullish()`/`.catch()` default in feedbackSchema.ts actually
 * takes effect. Used by both the non-streaming (/v3) and streaming
 * (complete event) call sites so they cannot drift from each other.
 *
 * Returns null on schema failure — callers fall back to the next engine,
 * exactly as a network error would.
 */
function normalizeBackendFeedback(
  raw: BackendFeedbackV2,
  source: string,
  transcript: string,
  inputMode: CoachInputMode | undefined,
): FeedbackV2 | null {
  let parsed: BackendFeedbackV2;
  try {
    // BackendFeedbackSchema is .passthrough(), so fields it doesn't declare
    // (issues, transcriptAnnotations, vocabularyV2, examiner, ...) survive
    // on the parsed object at runtime even though its static type doesn't
    // name them — safe to treat as BackendFeedbackV2 here.
    parsed = validateBackendFeedback(raw, source) as unknown as BackendFeedbackV2;
  } catch (validationErr) {
    if (validationErr instanceof SchemaValidationError) {
      console.warn(`[AI Feedback] ${source} returned invalid schema — treating as failed`);
      return null;
    }
    throw validationErr;
  }
  // Learn Batch 4 (D9): the coach filters run here, once, so the cards and
  // belief evidence see the same errors. Grounded against the transcript the
  // backend actually graded (it echoes it; audio requests are transcribed
  // server-side), else the one this client sent.
  const echoed = (parsed as { transcript?: unknown }).transcript;
  const graded = typeof echoed === 'string' && echoed.trim() ? echoed : transcript;
  const { feedback, dropped } = filterCoachFeedback(mergeV2Fields(mapBackendFeedback(parsed), parsed), graded, inputMode);
  if (dropped.length > 0) console.log(`[AI Feedback] ${source}: dropped ${dropped.length} claim(s) — ${dropped.join(', ')}`);
  return { ...feedback, gradedTranscript: graded };
}

// A free-text label like "Avoir vs Être" doesn't fit the closed IssueCategory
// enum — 'grammar' is the safe default; themeLabel (rendered preferentially
// by IssueRow) carries the actual category text.
const DEFAULT_ISSUE_CATEGORY = 'grammar';
const VALID_SEVERITIES: readonly Severity[] = ['major', 'minor', 'polish', 'strong', 'anglicism'];
const VALID_ISSUE_CATEGORIES: readonly IssueCategory[] = [
  'grammar', 'tense', 'gender', 'agreement', 'preposition',
  'elision', 'auxiliary', 'subjunctive', 'anglicism',
  'vocabulary', 'connectors', 'pronunciation', 'rhythm', 'fluency',
];

function toSeverity(raw: string | undefined): Severity {
  return VALID_SEVERITIES.includes(raw as Severity) ? (raw as Severity) : 'minor';
}

function toIssueCategory(raw: string | undefined): IssueCategory {
  return VALID_ISSUE_CATEGORIES.includes(raw as IssueCategory) ? (raw as IssueCategory) : DEFAULT_ISSUE_CATEGORY;
}

function toPriority(raw: number | undefined): 0 | 1 | 2 | 3 {
  const n = Math.round(raw ?? 0);
  return (n >= 0 && n <= 3 ? n : Math.max(0, Math.min(3, n))) as 0 | 1 | 2 | 3;
}

/**
 * Adapts the provider-neutral corrections[]/quoteSpans[] transport contract
 * (docs Stage 2) to the frontend's CoachingIssue[]/TranscriptSpan[] domain
 * shape. quoteSpans[] are resolved server-side against the canonical
 * transcript (finding A0) — the client never resolves quote occurrences
 * itself, it only splices the spans it's given (invariant #10).
 */
export function mapBackendCorrections(
  corrections: BackendCorrection[] | undefined,
  quoteSpans: BackendQuoteSpan[] | undefined,
): { issues: CoachingIssue[]; transcriptAnnotations: TranscriptSpan[] } | undefined {
  if (!corrections || corrections.length === 0) return undefined;

  const issues: CoachingIssue[] = corrections
    .filter((c): c is BackendCorrection & { id: string } => !!c.id)
    .map(c => ({
      id: c.id,
      category: DEFAULT_ISSUE_CATEGORY,
      severity: toSeverity(c.severity),
      quote: c.quote ?? '',
      diagnostic: c.explanation ?? c.description ?? '',
      correction: c.correction ?? '',
      marksImpact: toPriority(c.priority),
      themeLabel: c.label,
      masterTip: c.tip,
      mini_lesson: c.lesson ?? undefined,
    }));

  const issueIds = new Set(issues.map(i => i.id));
  const transcriptAnnotations: TranscriptSpan[] = (quoteSpans ?? [])
    .filter((s): s is Required<BackendQuoteSpan> =>
      typeof s.start === 'number' && typeof s.end === 'number' && !!s.correctionId && issueIds.has(s.correctionId))
    .map(s => {
      const issue = issues.find(i => i.id === s.correctionId)!;
      return { start: s.start, end: s.end, severity: issue.severity, category: issue.category, issueId: issue.id };
    });

  return { issues, transcriptAnnotations };
}

/**
 * Adapts the wire-shape changes[] (docs Stage 3) to the domain
 * ChangeAnnotation[] — a quote-less item carries no targeting information
 * and is dropped here rather than surfacing as an unattachable annotation
 * downstream. buildChanges.ts::attachChangeAnnotations does the actual
 * targeting against the client-computed diff at render time.
 */
export function mapBackendChanges(changes: BackendChangeAnnotation[] | undefined): ChangeAnnotation[] {
  return (changes ?? [])
    .filter((c): c is BackendChangeAnnotation & { quote: string } => !!c.quote)
    .map(c => ({
      quote: c.quote,
      quoteContext: c.quoteContext,
      category: toIssueCategory(c.category),
      explanation: c.explanation ?? '',
    }));
}

function mergeV2Fields(base: FeedbackV2, raw: BackendFeedbackV2): FeedbackV2 {
  // Accept schemaVersion 2 or 3 (>= 2)
  if ((raw.schemaVersion ?? 0) >= 2) {
    // corrections[]/quoteSpans[] (docs Stage 2) are the source of truth when
    // present; older backends that only ever passed through raw.issues/
    // raw.transcriptAnnotations (never actually populated server-side) still
    // degrade safely since those fields are simply undefined.
    const adapted = mapBackendCorrections(raw.corrections, raw.quoteSpans);
    return {
      ...base,
      schemaVersion: raw.schemaVersion,
      effectiveDepth: raw.effectiveDepth,
      examiner: raw.examiner,
      topPriorityIssueId: raw.topPriorityIssueId,
      strongestMomentSpan: raw.strongestMomentSpan,
      strongestMomentExplanation: raw.strongestMomentExplanation,
      // New coaching fields from redesigned backend
      best_moment: raw.best_moment,
      strengths: raw.strengths,
      encouragement: raw.encouragement,
      biggest_opportunity: raw.biggest_opportunity,
      improved_answer: raw.improved_answer,
      rephrase: raw.rephrase,
      advanced_answer: raw.advanced_answer,
      followUpQuestion: cleanFollowUpQuestion(raw.followUpQuestion),
      expansion_ideas: raw.expansion_ideas,
      formatted_transcript: raw.formatted_transcript,
      issues: adapted?.issues ?? raw.issues,
      transcriptAnnotations: adapted?.transcriptAnnotations ?? raw.transcriptAnnotations,
      changes: mapBackendChanges(raw.changes),
      vocabularyV2: raw.vocabularyV2,
      pronunciation: raw.pronunciation ?? base.pronunciation,
      deepAnalysis: raw.deepAnalysis,
      avoidanceReport: raw.avoidanceReport,
      skillContextUsed: raw.skillContextUsed,
      responseTier: raw.responseTier,
      expansionLevels: raw.expansionLevels,
      coachingLayer: raw.coachingLayer,
      confidence: raw.confidence,
      // docs §9.2/§14 Stage 8b — L2 gap-fill telemetry, never rendered as a verdict directly.
      answered_the_question: raw.answered_the_question,
      demands_met: raw.demands_met,
      demands_missed: raw.demands_missed,
      difficulty_fit: raw.difficulty_fit,
      demandsResolved: raw.demandsResolved,
      // learn-marking §7/§8.3 — ladder scheme only; `scores` above is already
      // the Exam-standard entry. markingVersion travels with the synced blob.
      levelCheck: raw.levelCheck,
      promptVersion: raw.promptVersion,
      ...(raw.levelCheck ? { markingVersion: raw.levelCheck.scheme } : {}),
    };
  }
  return base;
}

/**
 * Reliability plan §2.4: the two multipart upload sites hardcoded
 * 'recording.webm' regardless of the blob's actual negotiated mime type
 * (useRecording.ts picks the first of audio/webm, audio/ogg, audio/mp4 the
 * browser supports) — derive the extension from the real type instead.
 */
function audioFileNameFor(blob: Blob): string {
  const subtype = blob.type.split(';')[0]?.split('/')[1];
  const ext = subtype === 'ogg' ? 'ogg' : subtype === 'mp4' ? 'mp4' : 'webm';
  return `recording.${ext}`;
}

async function fetchWithTimeout<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const result = await fetcher(controller.signal);
    clearTimeout(timer);
    return result;
  } catch (err) {
    clearTimeout(timer);
    if ((err as Error).name === 'AbortError') {
      throw new Error('Request timed out');
    }
    throw err;
  }
}

async function tryNetworkFeedback(
  requestBody: Record<string, unknown>,
  audioBlob: Blob | undefined,
  engine: AIEngine,
  startTime: number,
  inputMode: CoachInputMode | undefined,
  /** Receives why this engine failed, so the caller can report it once every engine has. */
  onFailure?: (err: unknown) => void,
): Promise<{ result: FeedbackV2; actualEngine: AIEngine } | null> {
  const coldStart = getWarmupPhase() === 'warming';
  const timeoutMs = ENGINE_TIMEOUT_MS[engine] + (coldStart ? COLD_START_GRACE_MS : 0)
    + (requestBody.marking ? LADDER_CHECK_GRACE_MS : 0);
  const engineParam = engine === 'offline' ? undefined : engine;

  const bodyWithEngine = engineParam ? { ...requestBody, enginePreference: engineParam } : requestBody;

  console.log(`[AI Feedback] Attempting ${engine} (timeout: ${timeoutMs}ms${coldStart ? ', backend still warming' : ''})`);
  try {
    let raw: BackendFeedbackV2;
    if (audioBlob) {
      const formData = new FormData();
      const questionText = (requestBody.question as Record<string, unknown> | null)?.text ?? '';
      formData.append('audio', audioBlob, audioFileNameFor(audioBlob));
      formData.append('question', String(questionText));
      formData.append('data', JSON.stringify(bodyWithEngine));
      raw = await fetchWithTimeout(
        (signal) => postMultipartWithSignal<BackendFeedbackV2>('/api/feedback/v3', formData, signal),
        timeoutMs,
      );
    } else {
      raw = await fetchWithTimeout(
        (signal) => postWithSignal<BackendFeedbackV2>('/api/feedback/v3', bodyWithEngine, signal),
        timeoutMs,
      );
    }
    // A real round-trip is stronger evidence than a ping — reset the keepalive clock.
    noteBackendReachable();
    logProviderAttempts(raw, 'v3');
    // Validate the response shape before trusting it — schema failures fall
    // through to the next engine in the chain just like network errors do.
    const result = normalizeBackendFeedback(raw, `${engine}/v3`, String(requestBody.transcript ?? ''), inputMode);
    if (result === null) {
      onFailure?.(new SchemaValidationError(`${engine}/v3 feedback failed schema validation`));
      return null;
    }
    result.provider = raw.provider;
    result.providerAttempts = raw.providerAttempts;
    result.engineMeta = {
      requestedEngine: engine,
      actualEngine: (raw.provider as AIEngine | undefined) ?? engine,
      fallbackUsed: false,
      latencyMs: Date.now() - startTime,
      evaluatedAt: new Date().toISOString(),
    };
    return { result, actualEngine: result.engineMeta.actualEngine };
  } catch (err) {
    // An auth failure is not "this engine is down" — the next engine shares the
    // same token and would fail identically, so it propagates instead of being
    // swallowed into a silent engine-by-engine retry.
    if (isAuthRequiredError(err)) throw err;
    // Same for Learn's daily allowance: the next engine shares it.
    const dailyLimit = learnDailyLimitFrom(err, requestBody);
    if (dailyLimit) throw dailyLimit;
    onFailure?.(err);
    const msg = (err as Error).message;
    if (msg === 'Request timed out') {
      console.warn(`[AI Feedback] ${engine} timed out after ${timeoutMs}ms`);
    } else {
      console.warn(`[AI Feedback] ${engine} failed — ${msg}`);
    }
    return null;
  }
}

/** A non-2xx response; the message is the same `API <path> → <status>` text callers already log. */
export class ApiHttpError extends Error {
  constructor(
    path: string,
    readonly status: number,
    /** The response body as text, when it was read (a 429's reason lives here). */
    readonly body?: string,
  ) {
    super(`API ${path} → ${status}`);
    this.name = 'ApiHttpError';
  }
}

async function postWithSignal<T>(path: string, body: unknown, signal: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeader()) },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error(`[API] ${path} → ${res.status}`, text.slice(0, 300));
    trackQuotaHit(res.status, quotaFeatureForPath(path), quotaCodeFromBody(text));
    assertNotAuthFailure(path, res.status);
    throw new ApiHttpError(path, res.status, text);
  }
  return res.json() as Promise<T>;
}

/**
 * The authenticated JSON POST (guests pass while guest AI is on) for sibling features that own their own
 * request/response types (`features/ibdp/ibdpApi.ts`). A non-2xx is an `ApiHttpError` carrying the body.
 */
export const apiPostJson = postWithSignal;

/**
 * Learn's daily allowance of AI-marked answers is used up (launch limit: 3 per account per
 * day; backend `learn_answer`). Not "this engine is down": every engine shares the same
 * allowance, so it propagates out of getAIFeedback and Learn says "come back tomorrow"
 * instead of falling back to offline marking.
 */
export class LearnDailyLimitError extends Error {
  constructor(readonly limit?: number) {
    super('learn_daily_limit');
    this.name = 'LearnDailyLimitError';
  }
}

export function isLearnDailyLimitError(err: unknown): err is LearnDailyLimitError {
  return err instanceof LearnDailyLimitError;
}

/** A 429 for Learn's own daily allowance, as opposed to a rate limit or another feature's cap. */
function learnDailyLimitFrom(err: unknown, requestBody: Record<string, unknown>): LearnDailyLimitError | null {
  if (!(err instanceof ApiHttpError) || err.status !== 429 || requestBody.surface !== 'learn') return null;
  try {
    const body = JSON.parse(err.body ?? '') as { detail?: { error?: string; limit?: number } };
    return body.detail?.error === 'daily_quota_reached' ? new LearnDailyLimitError(body.detail.limit) : null;
  } catch {
    return null;
  }
}

export interface LearnAllowance {
  limit: number;
  used: number;
  remaining: number;
  /** True when the server applied the Premium limit (backend routers/billing.py). */
  premium: boolean;
  /** ISO time the allowance resets (midnight India time, 00:00 IST). */
  resetsAt: string;
}

/**
 * How many AI-marked Learn answers this account has left today, read without charging
 * (backend GET /api/learn/allowance). null when it could not be read — the caller then
 * lets the learner start and the server's own limit still applies.
 */
export async function getLearnAllowance(): Promise<LearnAllowance | null> {
  try {
    const res = await fetch(`${API_BASE}/api/learn/allowance`, { headers: await optionalAuthHeader() });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<LearnAllowance>;
    if (typeof data.limit !== 'number' || typeof data.remaining !== 'number') return null;
    return {
      limit: data.limit,
      used: data.used ?? data.limit - data.remaining,
      remaining: data.remaining,
      resetsAt: String(data.resetsAt ?? ''),
      premium: data.premium === true,
    };
  } catch {
    return null;
  }
}

async function postMultipartWithSignal<T>(path: string, formData: FormData, signal: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    body: formData,
    signal,
    headers: await authHeader(),
  });
  if (!res.ok) {
    trackQuotaHit(res.status, quotaFeatureForPath(path));
    assertNotAuthFailure(path, res.status);
    throw new Error(`API ${path} → ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/**
 * Reliability plan §2.4: ExamMode's fallback path when the browser has no
 * Web Speech API (recording.sttSupported === false). Backend/api's `source`
 * field discriminates a genuine (possibly-empty) transcription result from
 * an explicit provider failure — see backend/main.py's _groq_whisper /
 * _faster_whisper / the 'transcription-unavailable' branch. Timeout budget
 * mirrors ENGINE_TIMEOUT_MS's magnitude, generous for a single exam turn's
 * audio (seconds long).
 */
const TRANSCRIBE_TIMEOUT_MS = 30000;

export interface TranscribeAudioResult {
  text: string;
  source: string;
  /** The Whisper model ID the backend used (GROQ_WHISPER_MODEL); undefined from an older backend. */
  model?: string;
  /** Whisper segments with their confidence signals; empty when the provider gave none. */
  segments: RecognitionSegment[];
}

/**
 * `purpose` picks which daily cap the backend charges (backend/main.py's
 * _TRANSCRIBE_QUOTA_FEATURE): omitted = the shared `transcribe` cap, `exam_turn`
 * = one answer of an Exam Sim / Coached exam, `learn` = one Learn answer.
 */
export type TranscribePurpose = 'learn' | 'exam_turn' | 'junior' | 'ibdp_oral';

export interface TranscribeAudioOptions {
  /**
   * Context only — the question text (first line), then earlier answers. Never
   * the expected answer or a vocabulary list. The backend cuts it to Whisper's
   * 224-token limit; it is capped here at the route's own 1200-character limit.
   */
  prompt?: string;
  purpose?: TranscribePurpose;
  /** Aborts the request; the caller's abort surfaces as an AbortError. */
  signal?: AbortSignal;
  /** Overrides the 30 s default; a caller with a latency budget (Learn's confirm screen) gives up sooner. */
  timeoutMs?: number;
}

/** Same ceiling as the backend's `prompt` form field. */
const TRANSCRIBE_PROMPT_MAX_CHARS = 1200;

/** A non-2xx answer from /api/transcribe other than the auth/consent ones. Same message as the generic error it replaces. */
export class TranscribeHttpError extends ApiHttpError {
  constructor(
    status: number,
    /** Retry-After in seconds when the server sent one (rate-limit 429s do; a daily-cap 429 does not). */
    readonly retryAfterS: number | null,
  ) {
    super('/api/transcribe', status);
    this.name = 'TranscribeHttpError';
  }
}

export class TranscribeTimeoutError extends Error {
  constructor() {
    super('Transcription request timed out');
    this.name = 'TranscribeTimeoutError';
  }
}

function parseRetryAfter(header: string | null): number | null {
  if (!header) return null;
  const seconds = Number(header);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function normalizeSegments(raw: unknown): RecognitionSegment[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((seg) => {
    const s = (seg ?? {}) as Record<string, unknown>;
    return {
      startS: Math.max(0, numberOrNull(s.start) ?? 0),
      endS: Math.max(0, numberOrNull(s.end) ?? 0),
      text: typeof s.text === 'string' ? s.text : '',
      avgLogprob: numberOrNull(s.avgLogprob),
      noSpeechProb: (() => {
        const p = numberOrNull(s.noSpeechProb);
        return p === null ? null : Math.min(1, Math.max(0, p));
      })(),
      compressionRatio: numberOrNull(s.compressionRatio),
    };
  });
}

export async function transcribeAudio(
  audioBlob: Blob,
  language = 'fr',
  options: TranscribeAudioOptions = {},
): Promise<TranscribeAudioResult> {
  // Same Phase 3 gate as the feedback endpoints: no token, no point sending.
  const token = await getAccessToken();
  if (!token && !guestHasFreeAttempt()) throw new AuthRequiredError(guestAiEnabled() ? GUEST_LIMIT_MESSAGE : 'Sign in to use speech transcription.');

  const formData = new FormData();
  formData.append('audio', audioBlob, audioFileNameFor(audioBlob));
  formData.append('language', language);
  const prompt = options.prompt?.trim();
  if (prompt) formData.append('prompt', prompt.slice(0, TRANSCRIBE_PROMPT_MAX_CHARS));
  if (options.purpose) formData.append('purpose', options.purpose);

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, options.timeoutMs ?? TRANSCRIBE_TIMEOUT_MS);
  const onCallerAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) controller.abort();
    else options.signal.addEventListener('abort', onCallerAbort, { once: true });
  }
  try {
    const res = await fetch(`${API_BASE}/api/transcribe`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
      ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
    });
    if (!res.ok) {
      // The consent gate answers 403 {"detail":{"error":"consent_required"}} — not an expired session.
      if (res.status === 403 && isConsentRequiredBody(await res.json().catch(() => null))) {
        throw new ConsentRequiredError();
      }
      trackQuotaHit(res.status, options.purpose === 'exam_turn' ? 'exam_transcribe' : 'transcribe');
      assertNotAuthFailure('/api/transcribe', res.status);
      throw new TranscribeHttpError(res.status, parseRetryAfter(res.headers.get('Retry-After')));
    }
    const body = (await res.json()) as { text?: string; source?: string; model?: string; segments?: unknown };
    return {
      text: body.text ?? '',
      source: body.source ?? 'unknown',
      ...(typeof body.model === 'string' ? { model: body.model } : {}),
      segments: normalizeSegments(body.segments),
    };
  } catch (caught) {
    // The caller's own abort is not a timeout, and not a failure.
    if ((caught as Error).name === 'AbortError' && !timedOut) throw caught;
    const err = (caught as Error).name === 'AbortError' ? new TranscribeTimeoutError() : caught;
    // Reported here, once, for every caller (Learn, exam turns, Junior).
    // Consent 403 / quota 429 / auth are filtered as expected states.
    captureError(err, {
      area: options.purpose === 'exam_turn' ? 'exam_transcription' : 'transcription',
      stage: options.purpose ?? 'transcribe',
    });
    throw err;
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener('abort', onCallerAbort);
  }
}

/**
 * Get AI feedback for a transcript.
 * Tier 0 (empty): immediate local result, no score.
 * Tier 1 (1-3 words): immediate local result — too short for AI to add value.
 * Tier 2-3: full AI evaluation (Gemini → Groq → Offline fallback chain).
 */
/**
 * The only difficulty data sent to the coach backend. The CEFR target, tone and
 * rubric sentences are prompt text, so the backend owns them per tier; the
 * client names the tier and nothing else.
 *
 * While the adaptive Aim picker is live the learner never sees or picks a
 * tier (the grid is hidden), yet the persisted `selectedDifficulty` still
 * exists — sending it would apply a rubric the learner cannot see or change.
 * So no tier is sent and the backend uses its default IGCSE target (A2 with
 * elements of B1, TN p.11). The tier travels only on the legacy-grid path.
 */
export function buildDifficultyContext(difficulty: DifficultyTier): { tier: DifficultyTier } | undefined {
  if (resolveFeatureStatus('learnAdaptiveDifficulty') === 'live') return undefined;
  return { tier: difficulty };
}

/**
 * Which screen a coach-feedback request comes from (backend FEEDBACK_SURFACES,
 * security review F4). The server decides the daily limit from it: 'learn', or
 * no surface at all, charges Learn's own allowance (3 a day); the other screens
 * keep the looser feedback allowance.
 */
export type FeedbackSurface = 'learn' | 'placement' | 'news' | 'role_play' | 'scenario';

export async function getAIFeedback(
  transcript: string,
  question: Question,
  skillContext?: SkillContext,
  audioBlob?: Blob,
  enginePreference: AIEngine = 'groq',
  difficulty: DifficultyTier = DEFAULT_DIFFICULTY,
  /** 'speech' turns on the sound-alike filter (filterCoachFeedback); unknown keeps every error. */
  inputMode?: CoachInputMode,
  /**
   * learn-marking §8.1 — Learn alone opts into the ladder scheme. Only the
   * scheme is sent, never the learner's marking level (ADR 0013 rule 2).
   */
  marking?: LearnMarkingScheme,
  surface: FeedbackSurface = 'learn',
): Promise<FeedbackV2> {
  const startTime = Date.now();
  const tier = classifyTier(transcript);

  // Tier 0: no response at all — skip everything
  if (tier === 0) {
    const result = buildTier0Result();
    result.engineMeta = {
      requestedEngine: enginePreference,
      actualEngine: 'offline',
      fallbackUsed: false,
      latencyMs: 0,
      evaluatedAt: new Date().toISOString(),
    };
    return result;
  }

  // Offline: skip network entirely for all tiers
  if (enginePreference === 'offline') {
    const result = offlineEvaluate(transcript, question);
    result.engineMeta = {
      requestedEngine: 'offline',
      actualEngine: 'offline',
      fallbackUsed: false,
      latencyMs: Date.now() - startTime,
      evaluatedAt: new Date().toISOString(),
    };
    return result;
  }

  // Tier 1: very short answer (1-3 words) — return local result immediately.
  // No network round-trip: a 1-3 word answer gives any engine too little to
  // assess for a topic-conversation answer (TN p.11), so there is nothing to send.
  if (tier === 1) {
    const localResult = buildTier1LocalResult(transcript);
    localResult.engineMeta = {
      requestedEngine: enginePreference,
      actualEngine: 'offline',
      fallbackUsed: false,
      latencyMs: Date.now() - startTime,
      evaluatedAt: new Date().toISOString(),
    };
    return localResult;
  }

  const ctx = skillContext ?? buildSkillContext();

  const requestBody = {
    transcript,
    question: {
      id: question.id,
      text: question.text,
      topicKey: question.topicKey,
      difficulty: question.difficulty,
      modelAnswer: question.modelAnswer,
      keyVocab: question.keyVocab,
    },
    skillContext: ctx,
    difficultyContext: buildDifficultyContext(difficulty),
    ...buildDemandIdentity(question),
    demandSignals: buildDemandSignals(transcript, question),
    depth: buildRequestDepth(transcript, question, tier),
    ...(marking ? { marking } : {}),
    surface,
  };

  // Signed out (guest mode) there is no token to send, and every endpoint in
  // the chain below requires one since Phase 3 — firing them would just burn
  // two round-trips on guaranteed 401s before landing here anyway. Go straight
  // to offline evaluation, and say why, so the UI can prompt a sign-in instead
  // of blaming the network.
  if ((await checkGuestAttempt(question.id, transcript)) === 'guest-limit') {
    const signedOutReason = SIGNED_OUT_FEEDBACK_REASON;
    console.log('[AI Feedback] No session — skipping network engines, using offline evaluation');
    track({ name: 'ai_failover', props: { requested_engine: enginePreference, actual_engine: 'offline', reason: 'signed_out', latency_ms: Date.now() - startTime } });
    const signedOutResult = offlineEvaluate(transcript, question);
    signedOutResult.engineMeta = {
      requestedEngine: enginePreference,
      actualEngine: 'offline',
      fallbackUsed: true,
      failoverReason: signedOutReason,
      latencyMs: Date.now() - startTime,
      evaluatedAt: new Date().toISOString(),
    };
    return signedOutResult;
  }

  // Build fallback chain based on preference
  console.log(`[AI Feedback] Engine preference received: ${enginePreference}`);
  const fallbackChain: AIEngine[] = enginePreference === 'gemini'
    ? ['gemini', 'groq']
    : ['groq'];

  let failoverReason: string | undefined;
  let fallbackUsed = false;
  let lastFailure: unknown;

  for (let i = 0; i < fallbackChain.length; i++) {
    const engine = fallbackChain[i];
    const attempt = await tryNetworkFeedback(requestBody, audioBlob, engine, startTime, inputMode, (err) => { lastFailure = err; });
    if (attempt) {
      if (fallbackUsed && attempt.result.engineMeta) {
        attempt.result.engineMeta.fallbackUsed = true;
        attempt.result.engineMeta.failoverReason = failoverReason;
        attempt.result.engineMeta.requestedEngine = enginePreference;
      }
      // Tag tier and apply quality gate to network result
      attempt.result.responseTier = tier;
      return applyQualityGate(attempt.result, transcript);
    }
    // This engine failed — note the reason and try next
    failoverReason = `${engine.charAt(0).toUpperCase() + engine.slice(1)} timed out or was unavailable`;
    fallbackUsed = true;
    if (i < fallbackChain.length - 1) {
      track({ name: 'ai_failover', props: { requested_engine: enginePreference, actual_engine: fallbackChain[i + 1], reason: failoverReason, latency_ms: Date.now() - startTime } });
    }
  }

  // All network options exhausted → offline (already tier-aware and quality-gated in coachService)
  console.log('[AI Feedback] All network engines failed — using offline evaluation');
  // The learner now gets offline feedback instead of AI feedback: that's the
  // user-facing failure worth one Sentry issue (quota 429s etc. are filtered as expected).
  captureError(lastFailure ?? new Error('All feedback engines failed'), {
    area: 'learn_feedback',
    stage: 'all_engines_failed',
    engines: fallbackChain.join(','),
    latency_ms: Date.now() - startTime,
  });
  track({ name: 'ai_failover', props: { requested_engine: enginePreference, actual_engine: 'offline', reason: failoverReason ?? 'unknown', latency_ms: Date.now() - startTime } });
  const result = offlineEvaluate(transcript, question);
  result.engineMeta = {
    requestedEngine: enginePreference,
    actualEngine: 'offline',
    fallbackUsed: true,
    failoverReason,
    latencyMs: Date.now() - startTime,
    evaluatedAt: new Date().toISOString(),
  };
  return result;
}

export type { EngineMetadata };

// ── Examiner-mode feedback ──────────────────────────────────────────────────
//
// Deliberately routed through the same /api/feedback/v3 endpoint (Groq→Gemini
// chain) with a `feedbackMode: 'examiner'` flag — not a separate endpoint, and
// NOT a scorer: the legacy /api/feedback/igcse route (an invented scorer
// unrelated to the audited src/domain/igcse engine) was removed in Phase 3
// Batch C. This is examiner-voice practice commentary only. The response shape is ExaminerFeedback, never merged into
// FeedbackV2 — that type always carries a numeric `scores`, and examiner mode
// must never fabricate one.
//
// Phase 3 Batch 0: the client no longer builds or sends a prompt. It sends
// structured fields plus EXAMINER_FEEDBACK_PROMPT_VERSION; the backend renders
// the rubric-sourced template from backend/data/examiner_feedback/prompts.json
// (generated from examinerFeedback.ts by `npm run examiner:generate`), meters
// the call (Learn: `feedback`, rail: `exam_turn_feedback`) and 409s a version
// it doesn't hold. (backend/evaluator_service.py DOES contain a separate,
// unsourced Python rubric, but it is unreached from src/ — see
// docs/decisions/0003-node-engine-is-the-authoritative-scorer.md. It has
// nothing to do with this examiner-mode call.) Parsing, the display filters
// and grounding (parseAndGroundExaminerFeedback) plus the one-retry rule
// (getGroundedExaminerFeedback) still run client-side so every quote is
// checked against the exact transcript this client holds; the retry is sent
// as `attempt: 2`, a separately metered call. Batch B: the reply shape depends
// on the profile (learn / rail topic / rail role play), and the client sends
// `inputMode` so the prompt and the sound-alike filter treat a spoken answer
// differently from a typed one.

export class ExaminerFeedbackUnavailableError extends Error {
  constructor() {
    super('Could not get examiner feedback for that answer. Check your connection and try again.');
    this.name = 'ExaminerFeedbackUnavailableError';
  }
}

/** The backend's daily examiner-feedback quota is used up (HTTP 429). */
export class ExaminerQuotaExceededError extends Error {
  constructor() {
    super("You've used today's AI feedback allowance. It resets at midnight India time.");
    this.name = 'ExaminerQuotaExceededError';
  }
}

export function isExaminerQuotaExceededError(err: unknown): err is ExaminerQuotaExceededError {
  return err instanceof Error && err.name === 'ExaminerQuotaExceededError';
}

/** Which caller is asking, and what kind of turn this is. Learn is always a topic-style answer. */
export interface ExaminerFeedbackContext {
  profile: ExaminerFeedbackProfile;
  turnKind: ExaminerTurnKind;
  /** Whether the answer was spoken (transcribed) or typed. Absent means speech. It steers the sound-alike rule, client and server. */
  inputMode?: CandidateInputMode;
  contextQuestion?: string;
  rolePlaySetup?: string;
}

const LEARN_EXAMINER_CONTEXT: ExaminerFeedbackContext = { profile: 'learn', turnKind: 'topic', inputMode: 'speech' };

async function callExaminerModel(
  question: string,
  transcript: string,
  context: ExaminerFeedbackContext,
  attempt: 1 | 2,
  signal: AbortSignal,
): Promise<unknown> {
  return postWithSignal<unknown>(
    '/api/feedback/v3',
    {
      feedbackMode: 'examiner' as const,
      profile: context.profile,
      promptVersion: EXAMINER_FEEDBACK_PROMPT_VERSION,
      attempt,
      question,
      transcript,
      turnKind: context.turnKind,
      inputMode: context.inputMode ?? 'speech',
      ...(context.contextQuestion ? { contextQuestion: context.contextQuestion } : {}),
      ...(context.rolePlaySetup ? { rolePlaySetup: context.rolePlaySetup } : {}),
    },
    signal,
  );
}

export async function getExaminerFeedback(
  transcript: string,
  question: Question,
  signal: AbortSignal,
  context: ExaminerFeedbackContext = LEARN_EXAMINER_CONTEXT,
): Promise<ExaminerFeedback> {
  try {
    if ((await checkGuestAttempt(question.id, transcript)) === 'guest-limit') {
      throw new AuthRequiredError(GUEST_LIMIT_MESSAGE);
    }
    return await getGroundedExaminerFeedback(
      context.profile,
      { transcript, turnKind: context.turnKind, inputMode: context.inputMode },
      (attempt) => callExaminerModel(question.text, transcript, context, attempt, signal),
    );
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    if (err instanceof Error && err.name === 'ExaminerGroundingFailedError') {
      captureError(err, { area: 'examiner_feedback', stage: 'grounding_failed', profile: context.profile });
      throw err;
    }
    // No usable session: the caller shows its signed-out state, not "failed".
    if (isAuthRequiredError(err)) throw err;
    if (err instanceof ApiHttpError && err.status === 429) throw new ExaminerQuotaExceededError();
    captureError(err, { area: 'examiner_feedback', stage: 'request', profile: context.profile });
    // E1 parity: examiner mode has no offline fallback voice — a total
    // network failure must surface an honest error, never coach-voice
    // offline output silently substituted in.
    throw new ExaminerFeedbackUnavailableError();
  }
}

// ── Streaming feedback ────────────────────────────────────────────────────────

export type StreamPhase = 'transcribing' | 'generating' | 'complete';

export interface StreamFeedbackCallbacks {
  onStatus?: (phase: StreamPhase) => void;
  onTranscript?: (text: string) => void;
  onSection?: (type: string, data: Partial<FeedbackV2>) => void;
  onComplete: (feedback: FeedbackV2) => void;
  onError?: (message: string) => void;
}

function mergeSection(acc: Partial<FeedbackV2>, type: string, data: Record<string, unknown>): Partial<FeedbackV2> {
  switch (type) {
    case 'snapshot': {
      const raw = data as { scores?: { comm?: number; know?: number; acc?: number; overall?: number }; fluency?: number; cefrLevel?: string; wordCount?: number };
      // E2: this is a live preview (partialFeedback), never the recorded score — omit
      // scores entirely rather than fabricating an "overall: 5" placeholder when the
      // snapshot doesn't carry a real one yet. The 'complete' event supplies the real score.
      let scores: FeedbackV2['scores'] | undefined;
      try { scores = mapCoachScores(raw); } catch (e) { if (!(e instanceof NoScoreInFeedbackError)) throw e; }
      return {
        ...acc,
        ...(scores ? { scores } : {}),
        cefrLevel: raw.cefrLevel ?? acc.cefrLevel,
        wordCount: raw.wordCount ?? acc.wordCount,
      };
    }
    case 'strongest_moment':
      return { ...acc, best_moment: (data as { best_moment?: string }).best_moment };
    case 'opportunity':
      return { ...acc, biggest_opportunity: (data as { biggest_opportunity?: string }).biggest_opportunity };
    case 'grammar': {
      const raw = data as { grammar?: FeedbackV2['grammar'] };
      return { ...acc, grammar: raw.grammar };
    }
    case 'vocabulary': {
      const raw = data as { vocabulary?: FeedbackV2['vocabulary'] };
      return { ...acc, vocabulary: raw.vocabulary };
    }
    case 'pronunciation': {
      const raw = data as { pronunciation?: FeedbackV2['pronunciation'] };
      return { ...acc, pronunciation: raw.pronunciation };
    }
    case 'corrections': {
      // quoteSpans[] are only resolved server-side against the fully
      // assembled corrections list (docs Stage 2) — the mid-stream section
      // carries issues with no transcriptAnnotations yet; the 'complete'
      // event's normalizeBackendFeedback call supplies both.
      const raw = data as { corrections?: BackendCorrection[] };
      const adapted = mapBackendCorrections(raw.corrections, undefined);
      return adapted ? { ...acc, issues: adapted.issues } : acc;
    }
    default:
      return acc;
  }
}

export async function streamFeedback(
  transcript: string,
  question: Question,
  skillContext: import('../../types').SkillContext | undefined,
  audioBlob: Blob | undefined,
  enginePreference: AIEngine,
  difficulty: import('../../types').DifficultyTier,
  signal: AbortSignal,
  callbacks: StreamFeedbackCallbacks,
  /** See getAIFeedback's inputMode. */
  inputMode?: CoachInputMode,
  /** See getAIFeedback's marking. */
  marking?: LearnMarkingScheme,
): Promise<void> {
  const ctx = skillContext ?? buildSkillContext();

  const requestBody = {
    transcript,
    question: {
      id: question.id,
      text: question.text,
      topicKey: question.topicKey,
      difficulty: question.difficulty,
      modelAnswer: question.modelAnswer,
      keyVocab: question.keyVocab,
    },
    skillContext: ctx,
    difficultyContext: buildDifficultyContext(difficulty),
    // Bug fix (docs §3.12/§9.2): this was never sent, so the backend's
    // _parse_feedback_request fell through to its "groq" default regardless
    // of what the user selected — the engine selector was inert on this path.
    enginePreference,
    ...buildDemandIdentity(question),
    demandSignals: buildDemandSignals(transcript, question),
    depth: buildRequestDepth(transcript, question, classifyTier(transcript)),
    ...(marking ? { marking } : {}),
    // Only Learn streams.
    surface: 'learn' satisfies FeedbackSurface,
  };

  if ((await checkGuestAttempt(question.id, transcript)) === 'guest-limit') {
    throw new AuthRequiredError(GUEST_LIMIT_MESSAGE);
  }
  const streamAuthHeader = await authHeader();
  let res: Response;
  if (audioBlob) {
    const formData = new FormData();
    formData.append('audio', audioBlob, audioFileNameFor(audioBlob));
    formData.append('question', question.text);
    formData.append('data', JSON.stringify(requestBody));
    res = await fetch(`${API_BASE}/api/feedback/stream`, {
      method: 'POST',
      body: formData,
      signal,
      headers: streamAuthHeader,
    });
  } else {
    res = await fetch(`${API_BASE}/api/feedback/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...streamAuthHeader },
      body: JSON.stringify(requestBody),
      signal,
    });
  }

  if (!res.ok) {
    trackQuotaHit(res.status, 'feedback');
    assertNotAuthFailure('/api/feedback/stream', res.status);
    throw new Error(`API /api/feedback/stream → ${res.status}`);
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let lineBuffer = '';
  let partial: Partial<FeedbackV2> = {};

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    lineBuffer += decoder.decode(value, { stream: true });
    const lines = lineBuffer.split('\n');
    lineBuffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      let msg: { type: string; data: unknown };
      try {
        msg = JSON.parse(trimmed) as { type: string; data: unknown };
      } catch {
        continue;
      }

      const { type, data } = msg;

      if (type === 'status') {
        callbacks.onStatus?.((data as { phase: StreamPhase }).phase);
      } else if (type === 'transcript') {
        callbacks.onTranscript?.((data as { text: string }).text);
      } else if (type === 'error') {
        callbacks.onError?.((data as { message: string }).message);
      } else if (type === 'complete') {
        const raw = data as BackendFeedbackV2;
        logProviderAttempts(raw, 'stream');
        // Validate + map + merge through the same seam the non-streaming
        // path uses — the streaming complete payload was previously cast
        // straight to BackendFeedbackV2 with no validation at all.
        const base = normalizeBackendFeedback(raw, 'stream', transcript, inputMode);
        if (base === null) {
          callbacks.onError?.('Backend response failed validation');
          continue;
        }
        base.provider = raw.provider;
        base.providerAttempts = raw.providerAttempts;
        base.engineMeta = {
          requestedEngine: enginePreference,
          actualEngine: (raw.provider as AIEngine | undefined) ?? enginePreference,
          fallbackUsed: false,
          latencyMs: 0,
          evaluatedAt: new Date().toISOString(),
        };
        base.responseTier = base.responseTier ?? 2;
        const final = applyQualityGate(base, transcript);
        callbacks.onComplete(final);
      } else {
        // section event
        partial = mergeSection(partial, type, data as Record<string, unknown>);
        callbacks.onSection?.(type, { ...partial });
      }
    }
  }
}

export async function getRandomQuestionFromBackend(topicKey?: string): Promise<Question | null> {
  try {
    const path = topicKey ? `/api/questions/random?topic=${topicKey}` : '/api/questions/random';
    const res = await fetch(`${API_BASE}${path}`);
    if (!res.ok) return null;
    return res.json() as Promise<Question>;
  } catch { return null; }
}

/**
 * Off-script improv for the roleplay runtime.
 *
 * `scenario_id` must either name an entry of the backend's own
 * `ROLEPLAY_SCENARIOS` table (the authored ids `bakery`, `hairdresser`, …),
 * or be the literal `'custom'` paired with `custom_scenario` — used by
 * ScenarioArchitectSession.tsx for an AI-generated scenario with no
 * catalog id. `/api/roleplay/turn` now requires auth (Phase 3) and applies
 * a per-field length cap server-side before interpolating custom_scenario
 * into the prompt, which is what makes accepting client-authored scenario
 * text safe here (it wasn't, back when this endpoint was unauthenticated).
 *
 * turn_id (Phase 3, phase-3-plan-tidy-widget.md §2 correction #5): a
 * client-generated UUID minted once per turn attempt and resent unchanged
 * on retry, used directly as the AI-quota idempotency key server-side. A
 * hash of scenario_id+turn_history+transcript would collide across two
 * different sessions' first turns (turn_history always starts at [] with
 * no conversation identifier), so a real per-attempt id is required.
 */
export interface CustomScenario {
  title: string;
  scenario: string;
  npc_name: string;
  npc_personality: string;
  objectives: string[];
}

export interface RoleplayTurnRequest {
  scenario_id: string;
  turn_history: { speaker: 'examiner' | 'student'; text: string }[];
  student_transcript: string;
  is_final_turn?: boolean;
  custom_scenario?: CustomScenario;
  turn_id: string;
}

export interface RoleplayTurnResponse {
  reply: string;
  is_done: boolean;
  hint: string | null;
}

export async function getRoleplayTurn(req: RoleplayTurnRequest): Promise<RoleplayTurnResponse> {
  return post<RoleplayTurnResponse>('/api/roleplay/turn', req, true);
}

