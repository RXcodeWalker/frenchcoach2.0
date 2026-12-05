// @vitest-environment jsdom
// Phase 1.6 Part B — accountService RPC wrappers + local export merge.
// Mocks the Supabase client boundary and analyticsService's local export,
// per dailyChallengeService.test.ts's precedent.

import { describe, it, expect, beforeEach, vi } from 'vitest';

const rpcMock = vi.fn();

const getSessionMock = vi.fn();
vi.mock('../../../lib/supabase', () => ({
  supabase: { rpc: (...args: unknown[]) => rpcMock(...args), auth: { getSession: (...args: unknown[]) => getSessionMock(...args) } },
  supabaseConfigured: true,
}));

vi.mock('../../analytics/analyticsService', () => ({
  exportData: () => JSON.stringify({ sessions: [] }),
}));

const storageRemoveMock = vi.fn();
const scopeMock = vi.hoisted(() => ({ value: null as string | null }));
vi.mock('../../persistence/storage', () => ({
  getStorageScope: () => scopeMock.value,
  STORAGE_KEYS: { notebook: 'frenchCoach_notebook', pronunciationLab: 'frenchCoach_pronunciationLab', takeTimeline: 'frenchCoach_takeTimeline', speakingLog: 'frenchCoach_speakingLog', learnerTrack: 'frenchCoach_learnerTrack', junior: 'frenchCoach_junior', examProgramme: 'frenchCoach_examProgramme', ibdpProfile: 'frenchCoach_ibdpProfile', ibdpExtracts: 'frenchCoach_ibdpExtracts', ibdpPaper1Draft: 'frenchCoach_ibdpPaper1Draft', recentResources: 'frenchCoach_recentResources' },
  storageRemove: (...args: unknown[]) => storageRemoveMock(...args),
}));

const deleteTakesMock = vi.fn();
vi.mock('../../takeTimeline/takeStore', () => ({
  deleteTakesFor: (...args: unknown[]) => deleteTakesMock(...args),
}));

const cancelMock = vi.fn();
vi.mock('../../billing/billingClient', () => ({
  cancelSubscriptionsForDeletion: (...args: unknown[]) => cancelMock(...args),
}));

import { exportMyData, deleteMyAccount, AccountError } from '../accountService';

beforeEach(() => {
  rpcMock.mockReset();
  storageRemoveMock.mockReset();
  cancelMock.mockReset();
  cancelMock.mockResolvedValue(undefined);
  getSessionMock.mockReset();
  getSessionMock.mockResolvedValue({ data: { session: null } });
  deleteTakesMock.mockReset();
  deleteTakesMock.mockResolvedValue(undefined);
  scopeMock.value = null;
  // jsdom doesn't implement these — stub so exportMyData's download step doesn't throw.
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:mock'), revokeObjectURL: vi.fn() });
});

describe('exportMyData', () => {
  it('merges the cloud RPC payload with the local analytics export', async () => {
    rpcMock.mockResolvedValueOnce({ data: { profile: { id: 'u1' } }, error: null });
    const result = await exportMyData();
    expect(rpcMock).toHaveBeenCalledWith('export_my_data');
    expect(result.cloud).toEqual({ profile: { id: 'u1' } });
    expect(result.localAnalytics).toEqual({ sessions: [] });
    expect(result.exportedAt).toBeTruthy();
  });

  it('maps not_authenticated to a typed AccountError', async () => {
    rpcMock.mockResolvedValueOnce({ data: null, error: { message: 'not_authenticated' } });
    await expect(exportMyData()).rejects.toMatchObject({
      name: 'AccountError',
      code: 'not_authenticated',
    });
  });
});

describe('deleteMyAccount', () => {
  it('cancels Premium billing before deleting', async () => {
    const order: string[] = [];
    cancelMock.mockImplementationOnce(async () => { order.push('cancel'); });
    rpcMock.mockImplementationOnce(async () => { order.push('rpc'); return { data: { ok: true }, error: null }; });
    await deleteMyAccount();
    expect(order).toEqual(['cancel', 'rpc']);
  });

  it('still asks the database when cancelling fails, and maps its refusal', async () => {
    cancelMock.mockRejectedValueOnce(new Error('backend down'));
    rpcMock.mockResolvedValueOnce({ data: null, error: { message: 'active_subscription' } });
    await expect(deleteMyAccount()).rejects.toMatchObject({ name: 'AccountError', code: 'active_subscription' });
    expect(storageRemoveMock).not.toHaveBeenCalled();
  });

  it('calls delete_my_account and resolves on success', async () => {
    rpcMock.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await expect(deleteMyAccount()).resolves.toBeUndefined();
    expect(rpcMock).toHaveBeenCalledWith('delete_my_account');
  });

  it("removes this account's exam notebook from the device once the cloud erase succeeded", async () => {
    rpcMock.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await deleteMyAccount();
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_notebook');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_pronunciationLab');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_speakingLog');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_learnerTrack');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_junior');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_examProgramme');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_ibdpProfile');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_ibdpExtracts');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_ibdpPaper1Draft');
  });

  it('leaves the notebook alone when the cloud erase failed', async () => {
    rpcMock.mockResolvedValueOnce({ data: null, error: { message: 'boom' } });
    await deleteMyAccount().catch(() => undefined);
    expect(storageRemoveMock).not.toHaveBeenCalled();
  });

  it("erases the account's kept 'then and now' recordings and their marker once the cloud erase succeeded", async () => {
    getSessionMock.mockResolvedValue({ data: { session: { user: { id: 'user-1' } } } });
    rpcMock.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await deleteMyAccount();
    expect(deleteTakesMock).toHaveBeenCalledWith('user-1');
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_takeTimeline');
  });

  it("falls back to the running storage scope when the session can't be read, so the audio still goes", async () => {
    getSessionMock.mockRejectedValue(new Error('offline'));
    scopeMock.value = 'user-2';
    rpcMock.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await deleteMyAccount();
    expect(deleteTakesMock).toHaveBeenCalledWith('user-2');
  });

  it('keeps the recordings when the cloud erase failed, and never lets a failing audio delete block the rest', async () => {
    getSessionMock.mockResolvedValue({ data: { session: { user: { id: 'user-1' } } } });
    rpcMock.mockResolvedValueOnce({ data: null, error: { message: 'boom' } });
    await deleteMyAccount().catch(() => undefined);
    expect(deleteTakesMock).not.toHaveBeenCalled();

    deleteTakesMock.mockRejectedValueOnce(new Error('idb gone'));
    rpcMock.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await expect(deleteMyAccount()).resolves.toBeUndefined();
    expect(storageRemoveMock).toHaveBeenCalledWith('frenchCoach_notebook');
  });

  it('maps an RPC error to a typed AccountError', async () => {
    rpcMock.mockResolvedValueOnce({ data: null, error: { message: 'not_authenticated' } });
    const err = await deleteMyAccount().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AccountError);
    expect((err as AccountError).code).toBe('not_authenticated');
  });
});
