import { useCallback, useEffect, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase, supabaseConfigured } from '../../lib/supabase';

/**
 * One Supabase Realtime Broadcast channel per game. It carries no game data — only nudges:
 * the host sends `state` after every move, a player sends `ping` after joining or answering.
 * Whoever receives one fetches the real state from the database, so a forged message can only
 * cause an extra fetch. When the channel can't connect (a school firewall that blocks websockets),
 * the screens fall back to polling — `connected` tells them how often.
 */
export type LiveNudge = 'state' | 'ping';

export function useLiveChannel(gameId: string | null, onNudge: (event: LiveNudge) => void) {
  const [connected, setConnected] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const handler = useRef(onNudge);
  handler.current = onNudge;

  useEffect(() => {
    if (!gameId || !supabaseConfigured) return undefined;
    const channel = supabase.channel(`classe-live:${gameId}`, { config: { broadcast: { self: false } } });
    channel
      .on('broadcast', { event: 'state' }, () => handler.current('state'))
      .on('broadcast', { event: 'ping' }, () => handler.current('ping'))
      .subscribe((status) => setConnected(status === 'SUBSCRIBED'));
    channelRef.current = channel;
    return () => {
      channelRef.current = null;
      setConnected(false);
      void supabase.removeChannel(channel);
    };
  }, [gameId]);

  const send = useCallback((event: LiveNudge) => {
    const channel = channelRef.current;
    if (!channel) return;
    // Only over an open socket: the REST fallback would cost a request per nudge, and polling
    // already covers a closed channel.
    if ((channel as unknown as { state?: string }).state !== 'joined') return;
    void channel.send({ type: 'broadcast', event, payload: {} }).catch(() => undefined);
  }, []);

  return { connected, send };
}
