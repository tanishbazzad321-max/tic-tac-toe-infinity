// Supabase Edge Function: authoritative server-side move validation
// Mirrors src/engine/rules.ts exact turn sequence:
//   1. Validate monotonic moveSeq, turn ownership, and empty cell
//   2. Place mark & push FIFO queue
//   3. Check win immediately BEFORE fade removal
//   4. Pop oldest mark if exceeding active-mark limit
//   5. Check draw / turn cap
//   6. Switch turn & reset 30s turn deadline

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type Player = 'X' | 'O';
type CellValue = Player | null;

interface GameState {
  mode: 'classic' | 'infinite';
  size: 3 | 5 | 7;
  winLength: number;
  maxMarks: number | null;
  turnCap: number | null;
  board: CellValue[];
  queues: Record<Player, number[]>;
  currentPlayer: Player;
  moveCount: number;
  status: 'playing' | 'won' | 'draw';
  winner: Player | null;
  winLine: { player: Player; indices: number[] } | null;
  drawReason: string | null;
  lastMoveIndex: number | null;
  lastFadedIndex: number | null;
  lastFadedPlayer: Player | null;
  moveSeq: number;
}

function checkWin(board: CellValue[], size: number, winLen: number, player: Player): number[] | null {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const [dr, dc] of dirs) {
        const er = r + dr * (winLen - 1);
        const ec = c + dc * (winLen - 1);
        if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
        const indices: number[] = [];
        let ok = true;
        for (let k = 0; k < winLen; k++) {
          const idx = (r + dr * k) * size + (c + dc * k);
          if (board[idx] !== player) { ok = false; break; }
          indices.push(idx);
        }
        if (ok) return indices;
      }
    }
  }
  return null;
}

Deno.serve(async (req) => {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization' }), { status: 401 });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await userClient.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const { matchId, cellIndex, expectedSeq } = await req.json();
    const admin = createClient(supabaseUrl, serviceKey);

    const { data: match, error } = await admin
      .from('online_matches')
      .select('*')
      .eq('id', matchId)
      .single();

    if (error || !match) {
      return new Response(JSON.stringify({ error: 'Match not found' }), { status: 404 });
    }
    if (match.move_seq !== expectedSeq) {
      return new Response(JSON.stringify({ error: 'Stale move sequence' }), { status: 409 });
    }

    const state = match.state as GameState;
    if (state.status !== 'playing') {
      return new Response(JSON.stringify({ error: 'Match finished' }), { status: 400 });
    }

    const player: Player =
      uid === match.player_x_uid ? 'X' : uid === match.player_o_uid ? 'O' : ('' as Player);
    if (!player || player !== state.currentPlayer) {
      return new Response(JSON.stringify({ error: 'Not your turn' }), { status: 403 });
    }

    if (!Number.isInteger(cellIndex) || cellIndex < 0 || cellIndex >= state.board.length || state.board[cellIndex] !== null) {
      return new Response(JSON.stringify({ error: 'Invalid cell' }), { status: 400 });
    }

    const board = state.board.slice();
    const queues = { X: state.queues.X.slice(), O: state.queues.O.slice() };
    board[cellIndex] = player;
    queues[player].push(cellIndex);

    const moveCount = state.moveCount + 1;
    const moveSeq = match.move_seq + 1;
    const winIndices = checkWin(board, state.size, state.winLength, player);

    let nextState: GameState;
    if (winIndices) {
      nextState = {
        ...state,
        board,
        queues,
        moveCount,
        moveSeq,
        status: 'won',
        winner: player,
        winLine: { player, indices: winIndices },
        drawReason: null,
        lastMoveIndex: cellIndex,
        lastFadedIndex: null,
        lastFadedPlayer: null,
      };
    } else {
      let fadedIndex: number | null = null;
      if (state.mode === 'infinite' && state.maxMarks !== null && queues[player].length > state.maxMarks) {
        fadedIndex = queues[player].shift() ?? null;
        if (fadedIndex !== null) board[fadedIndex] = null;
      }

      let status: GameState['status'] = 'playing';
      let drawReason: string | null = null;
      if (state.mode === 'classic' && board.every((c) => c !== null)) {
        status = 'draw';
        drawReason = 'board_full';
      } else if (state.turnCap !== null && moveCount >= state.turnCap) {
        status = 'draw';
        drawReason = 'turn_cap';
      }

      nextState = {
        ...state,
        board,
        queues,
        currentPlayer: status === 'playing' ? (player === 'X' ? 'O' : 'X') : player,
        moveCount,
        moveSeq,
        status,
        winner: null,
        winLine: null,
        drawReason,
        lastMoveIndex: cellIndex,
        lastFadedIndex: fadedIndex,
        lastFadedPlayer: fadedIndex !== null ? player : null,
      };
    }

    const turnDeadline = new Date(Date.now() + 30_000).toISOString();
    const { error: updErr } = await admin
      .from('online_matches')
      .update({
        state: nextState,
        move_seq: moveSeq,
        turn_deadline: turnDeadline,
        updated_at: new Date().toISOString(),
      })
      .eq('id', matchId)
      .eq('move_seq', expectedSeq);

    if (updErr) {
      return new Response(JSON.stringify({ error: updErr.message }), { status: 409 });
    }

    return new Response(JSON.stringify({ state: nextState, moveSeq }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
