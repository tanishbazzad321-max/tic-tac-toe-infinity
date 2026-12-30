import { BoardSize, GameMode, GameState, Player } from '@/engine/types';

export const QUICK_EMOTES = [
  { id: 'gg', label: 'GG!' },
  { id: 'nice', label: 'Nice!' },
  { id: 'wow', label: 'Whoa!' },
  { id: 'think', label: 'Hmm…' },
  { id: 'rematch', label: 'Again?' },
] as const;

export type QuickEmoteId = (typeof QUICK_EMOTES)[number]['id'];

export const TURN_TIMER_SECONDS = 30;
export const RECONNECT_GRACE_SECONDS = 45;
export const ROOM_STAKE_OPTIONS = [0, 25, 50, 100, 250] as const;

export interface OnlineRoom {
  id: string;
  code: string;
  roomName: string;
  isPublic: boolean;
  coinStake: number;
  hostUid: string;
  guestUid: string | null;
  mode: GameMode;
  size: BoardSize;
  status: 'waiting' | 'active' | 'finished';
  matchId: string | null;
  expiresAt: string;
}

export interface OnlineMatchRow {
  id: string;
  room_id: string;
  player_x_uid: string;
  player_o_uid: string;
  coin_stake: number;
  state: GameState;
  move_seq: number;
  turn_deadline: string;
  last_emote: { from: Player; id: QuickEmoteId; ts: number } | null;
  updated_at: string;
}
