import { BoardSize, CellValue, GameConfig, GameMode, GameState, MoveResult, Player, WinLine } from './types';

export const DRAW_OFFER_MIN_MOVES = 20;

export function getModeRules(mode: GameMode, size: BoardSize): {
  size: BoardSize;
  winLength: number;
  maxMarks: number | null;
  turnCap: number | null;
} {
  if (mode === 'classic') {
    return {
      size: 3,
      winLength: 3,
      maxMarks: null,
      turnCap: null,
    };
  }
  if (size === 3) {
    return { size: 3, winLength: 3, maxMarks: 3, turnCap: 60 };
  }
  if (size === 5) {
    return { size: 5, winLength: 4, maxMarks: 4, turnCap: 100 };
  }
  return { size: 7, winLength: 4, maxMarks: 4, turnCap: 100 };
}

export function otherPlayer(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

export function getRuleSummary(mode: GameMode, size: BoardSize): string {
  const rules = getModeRules(mode, size);
  if (mode === 'classic') {
    return '3×3 · Connect 3 · Full board is a draw';
  }
  return `${rules.size}×${rules.size} · Connect ${rules.winLength} · Max ${rules.maxMarks} active marks (oldest fades)`;
}

/**
 * Precomputed cache of all winning line index tuples for each (size, winLength).
 * Fast O(lines * winLength) checking with zero allocations during AI search.
 */
const LINE_CACHE = new Map<string, number[][]>();

export function getAllWinningLines(size: BoardSize, winLength: number): number[][] {
  const key = `${size}:${winLength}`;
  const cached = LINE_CACHE.get(key);
  if (cached) return cached;

  const lines: number[][] = [];
  const dirs: [number, number][] = [
    [0, 1], // horizontal
    [1, 0], // vertical
    [1, 1], // diag down-right
    [1, -1], // diag down-left
  ];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const [dr, dc] of dirs) {
        const endR = r + dr * (winLength - 1);
        const endC = c + dc * (winLength - 1);
        if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;
        const indices: number[] = [];
        for (let k = 0; k < winLength; k++) {
          indices.push((r + dr * k) * size + (c + dc * k));
        }
        lines.push(indices);
      }
    }
  }

  LINE_CACHE.set(key, lines);
  return lines;
}

/**
 * Synchronously creates a fresh GameState ready for first-frame rendering.
 */
export function createInitialState(config: Pick<GameConfig, 'mode' | 'size' | 'firstPlayer'>): GameState {
  const rules = getModeRules(config.mode, config.size);
  const totalCells = rules.size * rules.size;
  return {
    mode: config.mode,
    size: rules.size,
    winLength: rules.winLength,
    maxMarks: rules.maxMarks,
    turnCap: rules.turnCap,
    board: Array<CellValue>(totalCells).fill(null),
    queues: { X: [], O: [] },
    currentPlayer: config.firstPlayer ?? 'X',
    moveCount: 0,
    status: 'playing',
    winner: null,
    winLine: null,
    drawReason: null,
    lastMoveIndex: null,
    lastFadedIndex: null,
    lastFadedPlayer: null,
    moveSeq: 0,
    history: [],
  };
}

/**
 * Checks whether the given player has a winning line on the board.
 * Returns the exact winning cell indices or null.
 */
export function getWinningLine(
  board: CellValue[],
  size: BoardSize,
  winLength: number,
  player: Player
): WinLine | null {
  const lines = getAllWinningLines(size, winLength);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let match = true;
    for (let k = 0; k < line.length; k++) {
      if (board[line[k]] !== player) {
        match = false;
        break;
      }
    }
    if (match) {
      return { player, indices: line };
    }
  }
  return null;
}

/**
 * Fast win check anchored at a specific move index (used inside AI search hot path).
 */
export function checkWinAtCell(
  board: CellValue[],
  size: number,
  winLength: number,
  index: number,
  player: Player
): boolean {
  const r0 = Math.floor(index / size);
  const c0 = index % size;
  const dirs: [number, number][] = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];

  for (let d = 0; d < 4; d++) {
    const dr = dirs[d][0];
    const dc = dirs[d][1];
    let count = 1;

    let r = r0 + dr;
    let c = c0 + dc;
    while (r >= 0 && r < size && c >= 0 && c < size && board[r * size + c] === player) {
      count++;
      r += dr;
      c += dc;
    }

    r = r0 - dr;
    c = c0 - dc;
    while (r >= 0 && r < size && c >= 0 && c < size && board[r * size + c] === player) {
      count++;
      r -= dr;
      c -= dc;
    }

    if (count >= winLength) return true;
  }
  return false;
}

/**
 * Returns the cell index that will fade next for the specified player
 * when that player places their next non-winning mark.
 */
export function getFadePreviewIndex(state: GameState, player: Player = state.currentPlayer): number | null {
  if (state.status !== 'playing' || state.mode !== 'infinite' || state.maxMarks === null) {
    return null;
  }
  const queue = state.queues[player];
  if (queue.length >= state.maxMarks) {
    return queue[0] ?? null;
  }
  return null;
}

/**
 * Returns true if the cell belongs to the specified player and is queued to fade on their next move.
 */
export function getFadePreviewSet(state: GameState): { current: number | null; other: number | null } {
  if (state.status !== 'playing' || state.mode !== 'infinite' || state.maxMarks === null) {
    return { current: null, other: null };
  }
  const curr = state.currentPlayer;
  const next = otherPlayer(curr);
  return {
    current: state.queues[curr].length >= state.maxMarks ? (state.queues[curr][0] ?? null) : null,
    other: state.queues[next].length >= state.maxMarks ? (state.queues[next][0] ?? null) : null,
  };
}

export function getLegalMoves(state: GameState): number[] {
  if (state.status !== 'playing') return [];
  const moves: number[] = [];
  for (let i = 0; i < state.board.length; i++) {
    if (state.board[i] === null) moves.push(i);
  }
  return moves;
}

export function canOfferDraw(state: GameState): boolean {
  return state.status === 'playing' && state.mode === 'infinite' && state.moveCount >= DRAW_OFFER_MIN_MOVES;
}

export function acceptMutualDraw(state: GameState): GameState {
  if (!canOfferDraw(state)) return state;
  return {
    ...state,
    status: 'draw',
    drawReason: 'mutual_agreement',
    winner: null,
    winLine: null,
  };
}

/**
 * Exact deterministic turn sequence shared across Local 2P, AI, and Online validation:
 *  1. Validate target cell is empty and match is active.
 *  2. Place mark and push coordinates to the player's FIFO queue.
 *  3. Check win immediately BEFORE fade removal (a winning move is never cancelled by fade).
 *  4. If no win and queue exceeds active-mark limit, pop and clear the player's oldest mark.
 *  5. Check draw conditions (full board in Classic, turn cap in Infinite).
 *  6. Switch turn.
 */
export function applyMove(state: GameState, index: number, expectedPlayer?: Player): MoveResult {
  if (state.status !== 'playing') {
    return { valid: false, reason: 'game_over', state, fadedIndex: null };
  }
  if (expectedPlayer && expectedPlayer !== state.currentPlayer) {
    return { valid: false, reason: 'wrong_turn', state, fadedIndex: null };
  }
  if (!Number.isInteger(index) || index < 0 || index >= state.board.length) {
    return { valid: false, reason: 'out_of_bounds', state, fadedIndex: null };
  }
  if (state.board[index] !== null) {
    return { valid: false, reason: 'occupied', state, fadedIndex: null };
  }

  const player = state.currentPlayer;
  const board = state.board.slice();
  const queueX = state.queues.X.slice();
  const queueO = state.queues.O.slice();
  const activeQueue = player === 'X' ? queueX : queueO;

  // Step 2: Place mark & push to FIFO queue
  board[index] = player;
  activeQueue.push(index);

  const moveCount = state.moveCount + 1;
  const moveSeq = state.moveSeq + 1;

  // Step 3: Check win immediately BEFORE fade removal
  const winLine = getWinningLine(board, state.size, state.winLength, player);
  if (winLine) {
    return {
      valid: true,
      fadedIndex: null,
      state: {
        ...state,
        board,
        queues: { X: queueX, O: queueO },
        moveCount,
        moveSeq,
        status: 'won',
        winner: player,
        winLine,
        drawReason: null,
        lastMoveIndex: index,
        lastFadedIndex: null,
        lastFadedPlayer: null,
        history: [...state.history, { player, index, fadedIndex: null }],
      },
    };
  }

  // Step 4: If Infinite Mode and queue exceeds limit, pop oldest mark
  let fadedIndex: number | null = null;
  if (state.mode === 'infinite' && state.maxMarks !== null && activeQueue.length > state.maxMarks) {
    fadedIndex = activeQueue.shift() ?? null;
    if (fadedIndex !== null) {
      board[fadedIndex] = null;
    }
  }

  // Step 5: Check draw conditions
  let status: GameState['status'] = 'playing';
  let drawReason: GameState['drawReason'] = null;
  if (state.mode === 'classic') {
    const hasEmpty = board.some((c) => c === null);
    if (!hasEmpty) {
      status = 'draw';
      drawReason = 'board_full';
    }
  } else if (state.turnCap !== null && moveCount >= state.turnCap) {
    status = 'draw';
    drawReason = 'turn_cap';
  }

  // Step 6: Switch turn if still playing
  const nextPlayer = status === 'playing' ? otherPlayer(player) : player;

  return {
    valid: true,
    fadedIndex,
    state: {
      ...state,
      board,
      queues: { X: queueX, O: queueO },
      currentPlayer: nextPlayer,
      moveCount,
      moveSeq,
      status,
      winner: null,
      winLine: null,
      drawReason,
      lastMoveIndex: index,
      lastFadedIndex: fadedIndex,
      lastFadedPlayer: fadedIndex !== null ? player : null,
      history: [...state.history, { player, index, fadedIndex }],
    },
  };
}

export function getRowCol(index: number, size: BoardSize): { row: number; col: number } {
  return {
    row: Math.floor(index / size),
    col: index % size,
  };
}

export function getCellLabel(index: number, size: BoardSize): string {
  const { row, col } = getRowCol(index, size);
  return `Row ${row + 1}, Column ${col + 1}`;
}

export function countActiveMarks(state: GameState, player: Player): number {
  return state.queues[player].length;
}
