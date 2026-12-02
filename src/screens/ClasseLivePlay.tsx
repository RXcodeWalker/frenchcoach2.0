import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { JoinView } from '../features/classeLive/player/JoinView';
import { PlayerGame } from '../features/classeLive/player/PlayerGame';
import { clearSeat, loadSeat, saveSeat } from '../features/classeLive/seat';
import type { Seat } from '../services/classeLive/liveApi';

/**
 * Classe Live for a student’s phone (`/live`, `/live?code=<code>` — the board’s QR code). Rendered by
 * AppShell before every auth, invite, age-band and onboarding gate: a player needs no account,
 * and nothing here touches app state, XP, analytics or sound (`classeLive.isolation.test.ts`).
 */
export function ClasseLivePlay() {
  const location = useLocation();
  const linkCode = new URLSearchParams(location.search).get('code')?.replace(/\D/g, '').slice(0, 6) ?? '';

  const [seat, setSeat] = useState<Seat | null>(() => {
    const stored = loadSeat();
    // A link to a different game wins over an old seat.
    if (stored && linkCode && stored.code !== linkCode) return null;
    return stored;
  });
  const [notice, setNotice] = useState<string | null>(null);

  const onJoined = useCallback((next: Seat) => {
    saveSeat(next);
    setNotice(null);
    setSeat(next);
  }, []);

  const onLost = useCallback((message: string) => {
    clearSeat();
    setNotice(message);
    setSeat(null);
  }, []);

  const onLeave = useCallback(() => {
    clearSeat();
    setNotice(null);
    setSeat(null);
  }, []);

  return (
    <div className="min-h-[100dvh] bg-bg text-ink">
      {seat ? (
        <PlayerGame key={seat.playerId} seat={seat} onLost={onLost} onLeave={onLeave} />
      ) : (
        <JoinView initialCode={linkCode} notice={notice} onJoined={onJoined} />
      )}
    </div>
  );
}
