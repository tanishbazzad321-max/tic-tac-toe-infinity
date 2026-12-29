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

export async function createPrivateRoom(
  mode: GameMode,
  size: BoardSize
): Promise<ServiceResult<OnlineRoom>> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Online backend not configured. Add EXPO_PUBLIC_SUPABASE_URL & ANON_KEY to enable live rooms.',
    };
  }
  const client = getSupabaseClient();
  const uid = await ensureAnonymousUid();
  if (!client || !uid) {
    return { ok: false, error: 'Could not initialize anonymous session. Check your connection.' };
  }

  const code = generateRoomCode();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const initialState = createInitialState({ mode, size });

  const { data, error } = await client
    .from('online_rooms')
    .insert({
      code,
      host_uid: uid,
      mode,
      size,
      status: 'waiting',
      expires_at: expiresAt,
    })
    .select('*')
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? 'Failed to create room.' };
  }

  // Pre-seed match row once guest joins via Edge Function or host RPC
  void initialState;

  return {
    ok: true,
    data: {
      id: data.id,
      code: data.code,
      hostUid: data.host_uid,
      guestUid: data.guest_uid,
      mode: data.mode,
      size: data.size,
      status: data.status,
      matchId: data.match_id,
      expiresAt: data.expires_at,
    },
  };
}

export async function joinRoomByCode(rawCode: string): Promise<ServiceResult<OnlineRoom>> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) {
    return { ok: false, error: 'Enter a valid 6-character room code.' };
  }
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Online backend not configured. Offline modes remain 100% playable.',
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
    return { ok: false, error: 'Room not found or already in progress.' };
  }

  const initialState = createInitialState({ mode: room.mode, size: room.size });
  const deadline = new Date(Date.now() + TURN_TIMER_SECONDS * 1000).toISOString();

  const { data: match, error: matchErr } = await client
    .from('online_matches')
    .insert({
      room_id: room.id,
      player_x_uid: room.host_uid,
      player_o_uid: uid,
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

  return {
    ok: true,
    data: {
      id: updated.id,
      code: updated.code,
      hostUid: updated.host_uid,
      guestUid: updated.guest_uid,
      mode: updated.mode,
      size: updated.size,
      status: updated.status,
      matchId: updated.match_id,
      expiresAt: updated.expires_at,
    },
  };
}

export async function enqueueQuickMatch(
  mode: GameMode,
  size: BoardSize
): Promise<ServiceResult<{ queueId: string; status: 'queued' | 'matched' }>> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Online backend not configured. Local 2P and Unbeatable AI work 100% offline!',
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
    .insert({ player_uid: uid, mode, size, expires_at: expiresAt })
    .select('id')
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? 'Matchmaking failed.' };
  }
  return { ok: true, data: { queueId: data.id, status: 'queued' } };
}

export async function submitOnlineMove(
  matchId: string,
  cellIndex: number,
  expectedSeq: number
): Promise<ServiceResult<unknown>> {
  const client = getSupabaseClient();
  if (!client) return { ok: false, error: 'Offline' };
  const { data, error } = await client.functions.invoke('submit-move', {
    body: { matchId, cellIndex, expectedSeq },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, data };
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
