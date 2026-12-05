import { useOptionalAuth } from '../../context/AuthContext';
import { useGuestMode } from '../../hooks/useGuestMode';

/**
 * Whether the visitor currently has an active app session (a signed-in account
 * or guest mode). Uses SSR-safe hooks so prerendered static HTML always sees
 * `false` and stays unchanged for logged-out visitors and search crawlers.
 */
export function useSignedInApp(): { isSignedInApp: boolean; isRealAccount: boolean; isGuest: boolean } {
  const auth = useOptionalAuth();
  const { isGuest } = useGuestMode();
  const isRealAccount = Boolean(auth?.user);
  return {
    isSignedInApp: isRealAccount || isGuest,
    isRealAccount,
    isGuest: !isRealAccount && isGuest,
  };
}
