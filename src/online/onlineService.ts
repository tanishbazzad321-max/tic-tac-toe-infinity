import { createInitialState } from '@/engine/rules';
import { BoardSize, GameMode } from '@/engine/types';
import { ensureAnonymousUid, getSupabaseClient, isSupabaseConfigured } from './supabase';
import { OnlineRoom, QuickEmoteId, TURN_TIMER_SECONDS } from './types';

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export interface ServiceResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

function mapRoomRow(data: Record<string, unknown>): OnlineRoom {
  return {
    id: String(data.id),
    code: String(data.code),
    roomName: String(data.room_name ?? 'Custom Room'),
    isPublic: Boolean(data.is_public ?? true),
    coinStake: Number(data.coin_stake ?? 0),
    hostUid: String(data.host_uid),
    guestUid: data.guest_uid ? String(data.guest_uid) : null,
    mode: (data.mode === 'classic' ? 'classic' : 'infinite') as GameMode,
    size: (Number(data.size) === 5 ? 5 : Number(data.size) === 7 ? 7 : 3) as BoardSize,
    status: (data.status as OnlineRoom['status']) ?? 'waiting',
    matchId: data.match_id ? String(data.match_id) : null,
    expiresAt: String(data.expires_at ?? ''),
  };
}

export async function listOpenRooms(): Promise<ServiceResult<OnlineRoom[]>> {
  if (!isSupabaseConfigured()) {
    return { ok: true, data: [] };
  }
  const client = getSupabaseClient();
  if (!client) return { ok: true, data: [] };

  const { data, error } = await client
    .from('online_rooms')
    .select('*')
    .eq('status', 'waiting')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, data: (data ?? []).map((r) => mapRoomRow(r as Record<string, unknown>)) };
}

export async function createCustomRoom(params: {
  roomName: string;
  mode: GameMode;
  size: BoardSize;
  coinStake: number;
  isPublic: boolean;
}): Promise<ServiceResult<OnlineRoom>> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Online backend not configured yet. Add EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_ANON_KEY to host live rooms.',
    };
  }
  const client = getSupabaseClient();
  const uid = await ensureAnonymousUid();
  if (!client || !uid) {
    return { ok: false, error: 'Could not initialize anonymous session. Check your connection.' };
  }

  const code = generateRoomCode();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await client
    .from('online_rooms')
    .insert({
      code,
      room_name: params.roomName.trim().slice(0, 26) || 'Custom Room',
      is_public: params.isPublic,
      coin_stake: Math.max(0, Math.floor(params.coinStake)),
      host_uid: uid,
      mode: params.mode,
      size: params.size,
      status: 'waiting',
      expires_at: expiresAt,
    })
    .select('*')
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? 'Failed to create room.' };
  }
  return { ok: true, data: mapRoomRow(data as Record<string, unknown>) };
}

export async function joinRoomByCode(rawCode: string): Promise<ServiceResult<OnlineRoom>> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) {
    return { ok: false, error: 'Enter a valid 6-character room code.' };
  }
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Online backend not configured. Offline modes & Coin Stake AI matches remain 100% playable!',
    };
  }
  const client = getSupabaseClient();
  const uid = await ensureAnonymousUid();
  if (!client || !uid) {
    return { ok: false, error: 'Unable to connect right now.' };
  }

  const { data: room, error: findErr } = await client
    .from('online_rooms')
    .select('*')
    .eq('code', code)
    .eq('status', 'waiting')
    .single();

  if (findErr || !room) {
    return { ok: false, error: 'Room not found or already started.' };
  }

  const initialState = createInitialState({ mode: room.mode, size: room.size });
  const deadline = new Date(Date.now() + TURN_TIMER_SECONDS * 1000).toISOString();

  const { data: match, error: matchErr } = await client
    .from('online_matches')
    .insert({
      room_id: room.id,
      player_x_uid: room.host_uid,
      player_o_uid: uid,
      coin_stake: room.coin_stake ?? 0,
      state: initialState,
      move_seq: 0,
      turn_deadline: deadline,
    })
    .select('id')
    .single();

  if (matchErr || !match) {
    return { ok: false, error: matchErr?.message ?? 'Could not start online match.' };
  }

  const { data: updated, error: updErr } = await client
    .from('online_rooms')
    .update({ guest_uid: uid, status: 'active', match_id: match.id })
    .eq('id', room.id)
    .select('*')
    .single();

  if (updErr || !updated) {
    return { ok: false, error: updErr?.message ?? 'Failed to join room.' };
  }

  return { ok: true, data: mapRoomRow(updated as Record<string, unknown>) };
}

export async function enqueueQuickMatch(
  mode: GameMode,
  size: BoardSize,
  coinStake: number
): Promise<ServiceResult<{ queueId: string; status: 'queued' | 'matched' }>> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Configure Supabase env vars to enable Quick Match, or play Stake Matches vs AI below!',
    };
  }
  const client = getSupabaseClient();
  const uid = await ensureAnonymousUid();
  if (!client || !uid) {
    return { ok: false, error: 'Unable to reach matchmaking server.' };
  }

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await client
    .from('matchmaking_queue')
    .insert({ player_uid: uid, mode, size, coin_stake: coinStake, expires_at: expiresAt })
    .select('id')
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? 'Matchmaking failed.' };
  }
  return { ok: true, data: { queueId: data.id, status: 'queued' } };
}

export async function sendQuickEmote(
  matchId: string,
  from: 'X' | 'O',
  emoteId: QuickEmoteId
): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client
    .from('online_matches')
    .update({ last_emote: { from, id: emoteId, ts: Date.now() } })
    .eq('id', matchId);
}
