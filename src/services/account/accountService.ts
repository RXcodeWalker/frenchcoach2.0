/**
 * Data export & account deletion (Phase 1.6 Part B). Wraps the two
 * SECURITY DEFINER RPCs (export_my_data, delete_my_account) following the
 * .rpc() error-handling shape used across src/services/social/ and
 * shopService.ts: no throw across a raw PostgrestError, map known codes.
 *
 * exportMyData() merges the cloud RPC payload with the local half — the
 * existing analyticsService.exportData() (previously dead code, no caller)
 * and a dump of this identity's own `*::identity` localStorage keys — into
 * one JSON file, then triggers a client-side download. Guest/offline users
 * (no Supabase session) still get a local-only export.
 */

import { supabase, supabaseConfigured } from '../../lib/supabase';
import { exportData as exportLocalAnalytics } from '../analytics/analyticsService';
import { STORAGE_KEYS, getStorageScope, storageRemove } from '../persistence/storage';
import { deleteSavedAnswersFor } from '../offline/savedAnswers';
import { deleteTakesFor } from '../takeTimeline/takeStore';
import { cancelSubscriptionsForDeletion } from '../billing/billingClient';

/** `active_subscription`: Premium could not be cancelled, so the database refused the delete. */
export type AccountErrorCode = 'not_authenticated' | 'network_error' | 'active_subscription' | 'unknown';

export class AccountError extends Error {
  code: AccountErrorCode;
  constructor(code: AccountErrorCode, message: string) {
    super(message);
    this.name = 'AccountError';
    this.code = code;
  }
}

function mapRpcError(message: string): AccountError {
  if (message.includes('not_authenticated') || message.includes('28000')) {
    return new AccountError('not_authenticated', message);
  }
  if (message.includes('active_subscription')) {
    return new AccountError('active_subscription', message);
  }
  return new AccountError('unknown', message);
}

/** Every `base::identity` localStorage entry for the current scope, keyed by base. */
function dumpScopedLocalStorage(): Record<string, unknown> {
  const identity = getStorageScope();
  if (identity === null || typeof localStorage === 'undefined') return {};
  const suffix = `::${identity}`;
  const dump: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !key.endsWith(suffix)) continue;
    const base = key.slice(0, -suffix.length);
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    try {
      dump[base] = JSON.parse(raw);
    } catch {
      dump[base] = raw;
    }
  }
  return dump;
}

export interface ExportedAccountData {
  exportedAt: string;
  cloud: unknown;
  localAnalytics: unknown;
  localStorage: Record<string, unknown>;
}

/**
 * Builds the full export payload and triggers a browser download of it as
 * a JSON file. Returns the payload too, mainly so tests/callers can inspect
 * it without re-parsing the downloaded file.
 */
export async function exportMyData(): Promise<ExportedAccountData> {
  let cloud: unknown = null;
  if (supabaseConfigured) {
    const { data, error } = await supabase.rpc('export_my_data');
    if (error) throw mapRpcError(error.message);
    cloud = data;
  }

  const payload: ExportedAccountData = {
    exportedAt: new Date().toISOString(),
    cloud,
    localAnalytics: JSON.parse(exportLocalAnalytics()),
    localStorage: dumpScopedLocalStorage(),
  };

  if (typeof document !== 'undefined') {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `french-coach-export-${payload.exportedAt.slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return payload;
}

/**
 * Erases the caller's cloud account (profiles row + every FK-cascaded child
 * row) via delete_my_account(). Does NOT sign the caller out or remove the
 * auth.users row itself (see the migration's header) — callers must still
 * call signOut() and navigate away.
 *
 * Once the cloud erase has succeeded it also removes this account's exam
 * notebook (Learn feedback Batch 6d), Pronunciation Lab history, the Lab's kept "then and now" recordings,
 * speaking log and saved offline answers (their recordings) from the device: sign-out and the guest copy leave per-user keys behind, so the
 * learner's own notes are removed here, before the caller signs out. A failed
 * erase leaves them alone.
 */
export async function deleteMyAccount(): Promise<void> {
  if (!supabaseConfigured) throw new AccountError('network_error', 'offline');
  let userId: string | null = null;
  try {
    userId = (await supabase.auth.getSession()).data.session?.user.id ?? null;
  } catch {
    // Unknown account: its saved offline answers stay until the device is cleared.
  }
  // Stop Premium billing first: the database refuses to delete an account that is
  // still being charged (migration 20261104230000). If this call fails, the RPC
  // below is still tried — it succeeds when there was nothing to cancel, and
  // answers active_subscription when there was.
  try {
    await cancelSubscriptionsForDeletion();
  } catch {
    // fall through to the database's own check
  }
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw mapRpcError(error.message);
  // Answers recorded offline (audio, in IndexedDB) for this account.
  if (userId) await deleteSavedAnswersFor(userId).catch(() => {});
  // The Lab's kept recordings of the learner's own takes (IndexedDB). If the session could not be read, the scope the app
  // is running under is the same account.
  const takesScope = userId ?? getStorageScope();
  if (takesScope) await deleteTakesFor(takesScope).catch(() => {});
  storageRemove(STORAGE_KEYS.takeTimeline);
  storageRemove(STORAGE_KEYS.notebook);
  storageRemove(STORAGE_KEYS.pronunciationLab);
  storageRemove(STORAGE_KEYS.speakingLog);
  storageRemove(STORAGE_KEYS.fluencyDrills);
  storageRemove(STORAGE_KEYS.learnerTrack);
  storageRemove(STORAGE_KEYS.junior);
  storageRemove(STORAGE_KEYS.examProgramme);
  storageRemove(STORAGE_KEYS.ibdpProfile);
  storageRemove(STORAGE_KEYS.ibdpExtracts);
  storageRemove(STORAGE_KEYS.ibdpPaper1Draft);
  storageRemove(STORAGE_KEYS.coachOutcomeLog);
  storageRemove(STORAGE_KEYS.coachWeeklyReview);
  storageRemove(STORAGE_KEYS.coachExamLosses);
  // The learner model's local copy (its cloud row, if synced, cascades with the profile).
  storageRemove(STORAGE_KEYS.learnerModel);
  storageRemove(STORAGE_KEYS.recentResources);
}
