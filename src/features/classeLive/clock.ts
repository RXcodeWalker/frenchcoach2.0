/**
 * The server's clock, as seen from this device. Every Classe Live response carries `serverNow`;
 * the offset is taken from the sample with the shortest round trip (the most precise), and older
 * samples age out so a device clock that jumps is followed. Timers on the board and the phones
 * all count down to the server's `endsAt`, so everyone sees the same deadline.
 */
export class ServerClock {
  private best: { offset: number; rtt: number; at: number } | null = null;

  update(serverNowIso: string, sentAt: number, receivedAt: number): void {
    const server = Date.parse(serverNowIso);
    if (!Number.isFinite(server)) return;
    const rtt = Math.max(0, receivedAt - sentAt);
    const offset = server - (sentAt + receivedAt) / 2;
    const stale = !this.best || receivedAt - this.best.at > 60_000;
    if (stale || rtt <= this.best!.rtt * 1.2) this.best = { offset, rtt, at: receivedAt };
  }

  now(): number {
    return Date.now() + (this.best?.offset ?? 0);
  }

  /** Milliseconds until an ISO time on the server's clock (negative once past). */
  msUntil(iso: string | null | undefined): number {
    if (!iso) return 0;
    return Date.parse(iso) - this.now();
  }
}
