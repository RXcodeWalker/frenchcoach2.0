import { supabase, supabaseConfigured } from '../../lib/supabase';
import type {
  HostState,
  LiveQuestion,
  LiveReport,
  LiveSettings,
  MyGame,
  PlayerState,
  SavedDeck,
} from '../../features/classeLive/types';

/**
 * Classe Live's only door to the backend (migration 20261202090000_classe_live.sql). Every
 * game write is an RPC; the database decides phases, timing, marks and points. Saved decks are a
 * plain owner-only table (RLS).
 */

export class LiveError extends Error {
  constructor(public code: string, message?: string) {
    super(message ?? code);
    this.name = 'LiveError';
  }
}

/** Measured round trip of the last call, for the server clock. */
export interface Timed<T> {
  data: T;
  sentAt: number;
  receivedAt: number;
}

function isNetworkError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return /fetch|network|load failed|timeout/i.test(msg);
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<Timed<T>> {
  if (!supabaseConfigured) throw new LiveError('not_configured');
  const sentAt = Date.now();
  let res;
  try {
    res = await supabase.rpc(fn, args);
  } catch (err) {
    throw new LiveError(isNetworkError(err) ? 'network' : 'unknown', err instanceof Error ? err.message : undefined);
  }
  const receivedAt = Date.now();
  if (res.error) {
    const msg = res.error.message ?? '';
    const known = msg.match(/live_[a-z_]+|not_signed_in/);
    if (res.error.code === 'PGRST202') throw new LiveError('not_deployed', msg);
    if (known) throw new LiveError(known[0], msg);
    throw new LiveError(isNetworkError(msg) ? 'network' : 'unknown', msg);
  }
  const data = res.data as { ok?: boolean; error?: string } | null;
  if (data && typeof data === 'object' && !Array.isArray(data) && data.ok === false) {
    throw new LiveError(data.error ?? 'unknown');
  }
  return { data: res.data as T, sentAt, receivedAt };
}

// ── Players (no account) ────────────────────────────────────────────────────────

export interface Seat {
  gameId: string;
  playerId: string;
  secret: string;
  nickname: string;
  code: string;
}

export async function joinGame(code: string, nickname: string): Promise<Seat> {
  const { data } = await rpc<{ gameId: string; playerId: string; secret: string; nickname: string }>('live_join', {
    p_code: code,
    p_nickname: nickname,
  });
  return { gameId: data.gameId, playerId: data.playerId, secret: data.secret, nickname: data.nickname, code };
}

export function playerState(seat: Seat): Promise<Timed<PlayerState>> {
  return rpc<PlayerState>('live_player_state', { p_player: seat.playerId, p_secret: seat.secret });
}

export async function submitAnswer(
  seat: Seat,
  index: number,
  answer: { choice: number } | { said: string[]; spoken: boolean },
): Promise<void> {
  await rpc('live_submit', {
    p_player: seat.playerId,
    p_secret: seat.secret,
    p_index: index,
    p_choice: 'choice' in answer ? answer.choice : null,
    p_said: 'said' in answer ? answer.said.slice(0, 5) : null,
    p_spoken: 'said' in answer ? answer.spoken : false,
  });
}

export async function leaveGame(seat: Seat): Promise<void> {
  await rpc('live_leave', { p_player: seat.playerId, p_secret: seat.secret });
}

// ── Hosts (signed in) ───────────────────────────────────────────────────────────

export async function createGame(title: string, questions: LiveQuestion[], settings: LiveSettings): Promise<{ gameId: string; code: string }> {
  const { data } = await rpc<{ gameId: string; code: string }>('live_create_game', {
    p_title: title,
    p_questions: questions,
    p_settings: settings,
  });
  return data;
}

export function hostState(gameId: string): Promise<Timed<HostState>> {
  return rpc<HostState>('live_host_state', { p_game: gameId });
}

export function hostAdvance(gameId: string, version: number): Promise<Timed<HostState>> {
  return rpc<HostState>('live_host_advance', { p_game: gameId, p_version: version });
}

export function hostEnd(gameId: string): Promise<Timed<HostState>> {
  return rpc<HostState>('live_host_end', { p_game: gameId });
}

export function hostKick(gameId: string, playerId: string): Promise<Timed<HostState>> {
  return rpc<HostState>('live_host_kick', { p_game: gameId, p_player: playerId });
}

export function hostSetLocked(gameId: string, locked: boolean): Promise<Timed<HostState>> {
  return rpc<HostState>('live_host_set_locked', { p_game: gameId, p_locked: locked });
}

export async function deleteGame(gameId: string): Promise<void> {
  await rpc('live_host_delete', { p_game: gameId });
}

export async function myGames(): Promise<MyGame[]> {
  const { data } = await rpc<MyGame[]>('live_my_games', {});
  return data ?? [];
}

export async function gameReport(gameId: string): Promise<LiveReport> {
  const { data } = await rpc<LiveReport>('live_host_report', { p_game: gameId });
  return data;
}

// ── Saved decks (owner-only table) ──────────────────────────────────────────────

interface DeckRow {
  id: string;
  title: string;
  questions: LiveQuestion[];
  updated_at: string;
}

const toDeck = (r: DeckRow): SavedDeck => ({ id: r.id, title: r.title, questions: r.questions, updatedAt: r.updated_at });

function tableError(error: { code?: string; message?: string }): LiveError {
  if (error.code === '42P01' || error.code === 'PGRST205') return new LiveError('not_deployed', error.message);
  if (/live_deck_limit/.test(error.message ?? '')) return new LiveError('live_deck_limit');
  if (error.code === '23514') return new LiveError('live_bad_questions', error.message);
  return new LiveError(isNetworkError(error.message) ? 'network' : 'unknown', error.message);
}

export async function listDecks(): Promise<SavedDeck[]> {
  const { data, error } = await supabase
    .from('live_decks')
    .select('id, title, questions, updated_at')
    .order('updated_at', { ascending: false });
  if (error) throw tableError(error);
  return ((data ?? []) as DeckRow[]).map(toDeck);
}

export async function getDeck(id: string): Promise<SavedDeck | null> {
  const { data, error } = await supabase.from('live_decks').select('id, title, questions, updated_at').eq('id', id).maybeSingle();
  if (error) throw tableError(error);
  return data ? toDeck(data as DeckRow) : null;
}

export async function saveDeck(deck: { id?: string; title: string; questions: LiveQuestion[] }): Promise<SavedDeck> {
  const row = { title: deck.title.trim(), questions: deck.questions };
  const query = deck.id
    ? supabase.from('live_decks').update(row).eq('id', deck.id).select('id, title, questions, updated_at').single()
    : supabase.from('live_decks').insert(row).select('id, title, questions, updated_at').single();
  const { data, error } = await query;
  if (error) throw tableError(error);
  return toDeck(data as DeckRow);
}

export async function deleteDeck(id: string): Promise<void> {
  const { error } = await supabase.from('live_decks').delete().eq('id', id);
  if (error) throw tableError(error);
}

// ── Messages ────────────────────────────────────────────────────────────────────

export function playerErrorMessage(code: string): string {
  switch (code) {
    case 'no_game': return 'No game with that code is running. Check the code on the board.';
    case 'locked': return 'The host has locked this game — no new players.';
    case 'full': return 'This game is full.';
    case 'bad_name': return 'Pick a name of 1 to 20 letters.';
    case 'blocked_name': return 'Pick a different name — that one can’t go on the board.';
    case 'name_taken': return 'Someone in this game already has that name. Add a letter.';
    case 'network': return 'No connection. Check the Wi-Fi and try again.';
    case 'not_deployed':
    case 'not_configured': return 'Classe Live is being switched on. Try again in a little while.';
    default: return 'Something went wrong. Try again.';
  }
}

export function hostErrorMessage(err: unknown): string {
  const code = err instanceof LiveError ? err.code : 'unknown';
  switch (code) {
    case 'not_signed_in': return 'Sign in to host a game.';
    case 'live_bad_questions': return 'One of the questions isn’t complete. Open the deck and check it.';
    case 'live_bad_title': return 'Give the game a title.';
    case 'live_not_found':
    case 'not_found': return 'That game isn’t yours or no longer exists.';
    case 'live_deck_limit': return 'You have 50 saved decks — delete one to save another.';
    case 'network': return 'No connection. Check the network and try again.';
    case 'not_deployed':
    case 'not_configured': return 'Classe Live is being switched on. Try again in a little while.';
    default: return 'Something went wrong. Try again.';
  }
}
