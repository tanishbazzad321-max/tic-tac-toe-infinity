import {
  checkWinAtCell,
  getAllWinningLines,
  getLegalMoves,
  otherPlayer,
} from './rules';
import { AiDifficulty, BoardSize, CellValue, GameState, Player } from './types';

export interface AiComputeOptions {
  /** Max wall-clock compute time in ms (strictly budgeted to protect 60 FPS UI). */
  timeBudgetMs?: number;
  /** Optional deterministic RNG for unit testing. */
  random?: () => number;
}

const INF = 1_000_000;
const WIN_SCORE = 100_000;

interface SearchContext {
  board: CellValue[];
  queues: Record<Player, number[]>;
  size: BoardSize;
  winLength: number;
  maxMarks: number | null;
  turnCap: number | null;
  moveCount: number;
  lines: number[][];
  deadline: number;
  aborted: boolean;
  nodes: number;
  tt: Map<string, { depth: number; score: number; flag: 0 | 1 | 2; bestMove: number }>;
  killers: Map<number, [number, number]>;
  history: Int32Array;
  rootPlayer: Player;
  /** Precomputed center-proximity bonus per cell index. */
  centerBonus: Float32Array;
}

function buildCenterBonus(size: BoardSize): Float32Array {
  const bonuses = new Float32Array(size * size);
  const mid = (size - 1) / 2;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const dist = Math.hypot(r - mid, c - mid);
      const maxDist = Math.hypot(mid, mid) || 1;
      bonuses[r * size + c] = (1 - dist / maxDist) * 18;
    }
  }
  return bonuses;
}

function stateKey(ctx: SearchContext, player: Player): string {
  // Include exact FIFO order in Infinite mode because two identical boards with different queues play differently!
  if (ctx.maxMarks === null) {
    let s = player;
    for (let i = 0; i < ctx.board.length; i++) {
      s += ctx.board[i] === null ? '.' : ctx.board[i];
    }
    return s;
  }
  return `${player}|${ctx.queues.X.join(',')}|${ctx.queues.O.join(',')}`;
}

/**
 * Generates immediate winning move indices for `player` under exact win-before-fade rules.
 */
function findImmediateWins(
  board: CellValue[],
  size: BoardSize,
  winLength: number,
  player: Player
): number[] {
  const wins: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== null) continue;
    board[i] = player;
    if (checkWinAtCell(board, size, winLength, i, player)) {
      wins.push(i);
    }
    board[i] = null;
  }
  return wins;
}

/**
 * Evaluates a non-terminal position from `player`'s perspective with full FIFO fade awareness.
 * Older marks about to fade (queue[0]) lose durability credit unless they complete an immediate win.
 */
function evaluatePosition(ctx: SearchContext, player: Player): number {
  const opp = otherPlayer(player);
  const { board, lines, winLength, maxMarks, queues, centerBonus } = ctx;

  const fadingP = maxMarks !== null && queues[player].length >= maxMarks ? queues[player][0] : -1;
  const fadingO = maxMarks !== null && queues[opp].length >= maxMarks ? queues[opp][0] : -1;

  let score = 0;
  let playerImmediateThreats = 0;
  let oppImmediateThreats = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let pCount = 0;
    let oCount = 0;
    let pFadingInLine = false;
    let oFadingInLine = false;

    for (let k = 0; k < line.length; k++) {
      const idx = line[k];
      const cell = board[idx];
      if (cell === player) {
        pCount++;
        if (idx === fadingP) pFadingInLine = true;
      } else if (cell === opp) {
        oCount++;
        if (idx === fadingO) oFadingInLine = true;
      }
    }

    if (pCount > 0 && oCount > 0) {
      // In Infinite Mode, a line blocked ONLY by an opponent's mark that is about to fade becomes live soon!
      if (maxMarks !== null && oCount === 1 && oFadingInLine) {
        if (pCount === winLength - 1) score += 28;
        else if (pCount === winLength - 2) score += 8;
      } else if (maxMarks !== null && pCount === 1 && pFadingInLine) {
        if (oCount === winLength - 1) score -= 28;
        else if (oCount === winLength - 2) score -= 8;
      }
      continue;
    }

    if (pCount > 0) {
      if (pCount === winLength) return WIN_SCORE;
      if (pCount === winLength - 1) {
        // Immediate threat is valid even if oldest mark is in line (win-before-fade rule!)
        playerImmediateThreats++;
        score += 420;
      } else if (pCount === winLength - 2) {
        score += pFadingInLine ? 22 : 76;
      } else if (pCount === 1) {
        score += pFadingInLine ? 3 : 12;
      }
    } else if (oCount > 0) {
      if (oCount === winLength) return -WIN_SCORE;
      if (oCount === winLength - 1) {
        oppImmediateThreats++;
        score -= 480;
      } else if (oCount === winLength - 2) {
        score -= oFadingInLine ? 26 : 92;
      } else if (oCount === 1) {
        score -= oFadingInLine ? 3 : 14;
      }
    }
  }

  // Fork / double-threat mastery: two distinct winning squares is virtually forcing!
  if (playerImmediateThreats >= 2) score += 1600;
  if (oppImmediateThreats >= 2) score -= 1800;

  // Positional center control (slightly discounted if the center mark is about to fade)
  for (let i = 0; i < queues[player].length; i++) {
    const idx = queues[player][i];
    score += centerBonus[idx] * (idx === fadingP ? 0.35 : 1);
  }
  for (let i = 0; i < queues[opp].length; i++) {
    const idx = queues[opp][i];
    score -= centerBonus[idx] * (idx === fadingO ? 0.35 : 1);
  }

  return score;
}

/**
 * Generates ordered candidate moves.
 * On 5x5 & 7x7, restricts search to the active region (Chebyshev distance <= 2 from occupied marks)
 * plus tactical winning/blocking squares and center cells so deep search finishes well under 400ms.
 */
function getCandidateMoves(ctx: SearchContext, player: Player, depth: number, ttBestMove: number): number[] {
  const { board, size, winLength, centerBonus } = ctx;
  const total = board.length;
  const emptyCount = total - (ctx.queues.X.length + ctx.queues.O.length);

  let candidates: number[];
  if (size === 3 || emptyCount >= total - 1) {
    candidates = [];
    for (let i = 0; i < total; i++) {
      if (board[i] === null) candidates.push(i);
    }
  } else {
    const near = new Uint8Array(total);
    const radius = 2;
    for (let i = 0; i < total; i++) {
      if (board[i] === null) continue;
      const r0 = Math.floor(i / size);
      const c0 = i % size;
      const rMin = Math.max(0, r0 - radius);
      const rMax = Math.min(size - 1, r0 + radius);
      const cMin = Math.max(0, c0 - radius);
      const cMax = Math.min(size - 1, c0 + radius);
      for (let r = rMin; r <= rMax; r++) {
        for (let c = cMin; c <= cMax; c++) {
          const idx = r * size + c;
          if (board[idx] === null) near[idx] = 1;
        }
      }
    }

    candidates = [];
    for (let i = 0; i < total; i++) {
      if (near[i] === 1) candidates.push(i);
    }

    if (candidates.length === 0) {
      const mid = Math.floor(size / 2);
      candidates.push(mid * size + mid);
    }
  }

  const opp = otherPlayer(player);
  const killerPair = ctx.killers.get(depth);

  // Score each candidate for superior alpha-beta move ordering
  const scored = candidates.map((idx) => {
    let priority = centerBonus[idx] + ctx.history[idx] * 0.01;
    if (idx === ttBestMove) priority += 100_000;

    // Immediate win? Highest priority!
    board[idx] = player;
    if (checkWinAtCell(board, size, winLength, idx, player)) priority += 50_000;
    board[idx] = null;

    // Blocks opponent immediate win? Second highest priority!
    board[idx] = opp;
    if (checkWinAtCell(board, size, winLength, idx, opp)) priority += 25_000;
    board[idx] = null;

    if (killerPair && (idx === killerPair[0] || idx === killerPair[1])) {
      priority += 1_500;
    }

    // Small neighbor adjacency bonus on larger boards
    if (size > 3) {
      const r0 = Math.floor(idx / size);
      const c0 = idx % size;
      let adjP = 0;
      let adjO = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const val = board[r * size + c];
          if (val === player) adjP++;
          else if (val === opp) adjO++;
        }
      }
      priority += adjP * 14 + adjO * 9;
    }

    return { idx, priority };
  });

  scored.sort((a, b) => b.priority - a.priority);

  // Cap branching factor on 5x5/7x7 to maximize depth inside the <400ms budget
  const limit = size === 7 ? 14 : size === 5 ? 16 : total;
  const result: number[] = [];
  for (let i = 0; i < Math.min(limit, scored.length); i++) {
    result.push(scored[i].idx);
  }
  return result;
}

function recordKiller(ctx: SearchContext, depth: number, move: number): void {
  const existing = ctx.killers.get(depth);
  if (!existing) {
    ctx.killers.set(depth, [move, -1]);
  } else if (existing[0] !== move) {
    ctx.killers.set(depth, [move, existing[0]]);
  }
}

/**
 * Negamax with alpha-beta pruning, transposition table, killer heuristic, and exact FIFO fade undo.
 */
function negamax(
  ctx: SearchContext,
  player: Player,
  depth: number,
  ply: number,
  alpha: number,
  beta: number
): number {
  ctx.nodes++;
  if ((ctx.nodes & 1023) === 0 && Date.now() >= ctx.deadline) {
    ctx.aborted = true;
    return 0;
  }

  const origAlpha = alpha;
  const key = stateKey(ctx, player);
  const ttEntry = ctx.tt.get(key);
  let ttBestMove = -1;

  if (ttEntry) {
    ttBestMove = ttEntry.bestMove;
    if (ttEntry.depth >= depth) {
      if (ttEntry.flag === 0) return ttEntry.score;
      if (ttEntry.flag === 1) alpha = Math.max(alpha, ttEntry.score);
      else if (ttEntry.flag === 2) beta = Math.min(beta, ttEntry.score);
      if (alpha >= beta) return ttEntry.score;
    }
  }

  // Turn cap draw check for Infinite Mode
  if (ctx.turnCap !== null && ctx.moveCount + ply >= ctx.turnCap) {
    return 0;
  }

  if (depth <= 0) {
    return evaluatePosition(ctx, player);
  }

  const moves = getCandidateMoves(ctx, player, ply, ttBestMove);
  if (moves.length === 0) {
    return 0;
  }

  const opp = otherPlayer(player);
  const queue = ctx.queues[player];
  let bestScore = -INF;
  let bestMove = moves[0];

  for (let i = 0; i < moves.length; i++) {
    const idx = moves[i];

    // Apply move
    ctx.board[idx] = player;
    queue.push(idx);

    // Win-before-fade check!
    if (checkWinAtCell(ctx.board, ctx.size, ctx.winLength, idx, player)) {
      queue.pop();
      ctx.board[idx] = null;
      const winScore = WIN_SCORE - ply;
      ctx.tt.set(key, { depth, score: winScore, flag: 0, bestMove: idx });
      return winScore;
    }

    // Pop oldest mark if exceeding active-mark limit
    let faded: number | null = null;
    if (ctx.maxMarks !== null && queue.length > ctx.maxMarks) {
      faded = queue.shift() ?? null;
      if (faded !== null) {
        ctx.board[faded] = null;
      }
    }

    // Classic full-board draw check
    let score: number;
    if (ctx.maxMarks === null && ctx.queues.X.length + ctx.queues.O.length >= ctx.board.length) {
      score = 0;
    } else {
      score = -negamax(ctx, opp, depth - 1, ply + 1, -beta, -alpha);
    }

    // Undo move in exact reverse order
    if (faded !== null) {
      ctx.board[faded] = player;
      queue.unshift(faded);
    }
    queue.pop();
    ctx.board[idx] = null;

    if (ctx.aborted) return 0;

    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
    if (score > alpha) {
      alpha = score;
      if (alpha >= beta) {
        recordKiller(ctx, ply, idx);
        ctx.history[idx] += depth * depth;
        break;
      }
    }
  }

  let flag: 0 | 1 | 2 = 0;
  if (bestScore <= origAlpha) flag = 2;
  else if (bestScore >= beta) flag = 1;

  // Cap TT memory so long mobile sessions never bloat RAM
  if (ctx.tt.size < 65_000) {
    ctx.tt.set(key, { depth, score: bestScore, flag, bestMove });
  }

  return bestScore;
}

/**
 * Computes the optimal move for the active player using the exact rules of `src/engine/rules.ts`.
 * - Easy: Legal moves with casual randomness and occasional immediate win detection.
 * - Medium: Takes immediate wins, blocks immediate threats, and plays tactically with fade awareness.
 * - Hard (Unbeatable):
 *   * Classic 3x3: Exact full-depth Minimax + Alpha-Beta + Transposition Table (mathematically unbeatable).
 *   * Infinite 3x3: Deep Iterative Deepening Alpha-Beta + FIFO-aware Transposition Table.
 *   * Infinite 5x5 & 7x7: Time-bounded Iterative Deepening Alpha-Beta + active-region move ordering + fade-aware heuristics.
 */
export function computeAiMove(
  state: GameState,
  difficulty: AiDifficulty,
  options: AiComputeOptions = {}
): number {
  const legal = getLegalMoves(state);
  if (legal.length === 0) return -1;
  if (legal.length === 1) return legal[0];

  const rng = options.random ?? Math.random;
  const player = state.currentPlayer;
  const opp = otherPlayer(player);
  const timeBudgetMs = options.timeBudgetMs ?? (state.size === 7 ? 360 : state.size === 5 ? 340 : 300);

  // Instant opening move on empty 5x5 or 7x7 boards -> claim exact center cleanly
  if (state.moveCount === 0 && state.size > 3) {
    const mid = Math.floor(state.size / 2);
    return mid * state.size + mid;
  }

  const boardCopy = state.board.slice();
  const immediateWins = findImmediateWins(boardCopy, state.size, state.winLength, player);

  // ── EASY ──
  if (difficulty === 'easy') {
    if (immediateWins.length > 0 && rng() < 0.65) {
      return immediateWins[Math.floor(rng() * immediateWins.length)];
    }
    return legal[Math.floor(rng() * legal.length)];
  }

  // Always take immediate wins for Medium & Hard! (Respects win-before-fade.)
  if (immediateWins.length > 0) {
    return immediateWins[0];
  }

  const oppWins = findImmediateWins(boardCopy, state.size, state.winLength, opp);

  // ── MEDIUM ──
  if (difficulty === 'medium') {
    // Always block a single forced loss
    if (oppWins.length > 0) {
      return oppWins[0];
    }

    // Play a smart 2-ply fade-aware tactical choice (occasionally slightly imperfect so humans can outplay it)
    if (rng() < 0.22) {
      return legal[Math.floor(rng() * legal.length)];
    }

    const ctx: SearchContext = {
      board: boardCopy,
      queues: { X: state.queues.X.slice(), O: state.queues.O.slice() },
      size: state.size,
      winLength: state.winLength,
      maxMarks: state.maxMarks,
      turnCap: state.turnCap,
      moveCount: state.moveCount,
      lines: getAllWinningLines(state.size, state.winLength),
      deadline: Date.now() + 90,
      aborted: false,
      nodes: 0,
      tt: new Map(),
      killers: new Map(),
      history: new Int32Array(boardCopy.length),
      rootPlayer: player,
      centerBonus: buildCenterBonus(state.size),
    };
    const depth = state.size === 3 ? 3 : 2;
    const candidates = getCandidateMoves(ctx, player, 0, -1);
    let bestMove = candidates[0];
    let bestScore = -INF;
    const q = ctx.queues[player];

    for (const idx of candidates) {
      ctx.board[idx] = player;
      q.push(idx);
      let faded: number | null = null;
      if (ctx.maxMarks !== null && q.length > ctx.maxMarks) {
        faded = q.shift() ?? null;
        if (faded !== null) ctx.board[faded] = null;
      }
      const score = -negamax(ctx, opp, depth - 1, 1, -INF, INF) + (rng() - 0.5) * 18;
      if (faded !== null) {
        ctx.board[faded] = player;
        q.unshift(faded);
      }
      q.pop();
      ctx.board[idx] = null;
      if (score > bestScore) {
        bestScore = score;
        bestMove = idx;
      }
    }
    return bestMove;
  }

  // ── HARD (UNBEATABLE) ──
  // Instant forced block on 1 threat (saves search time to look deeper on alternatives only when needed)
  if (oppWins.length === 1) {
    return oppWins[0];
  }

  // Classic 3x3: Exact full-depth Minimax + Alpha-Beta + TT — mathematically impossible to beat!
  if (state.mode === 'classic' && state.size === 3) {
    // Classic opening optimization: take center or best corner immediately
    if (state.moveCount === 0) return 4;
    if (state.moveCount === 1 && state.board[4] === null) return 4;

    const ctx: SearchContext = {
      board: boardCopy,
      queues: { X: state.queues.X.slice(), O: state.queues.O.slice() },
      size: 3,
      winLength: 3,
      maxMarks: null,
      turnCap: null,
      moveCount: state.moveCount,
      lines: getAllWinningLines(3, 3),
      deadline: Date.now() + 2_000, // Completes in <5ms anyway
      aborted: false,
      nodes: 0,
      tt: new Map(),
      killers: new Map(),
      history: new Int32Array(9),
      rootPlayer: player,
      centerBonus: buildCenterBonus(3),
    };

    let bestMove = legal[0];
    let bestScore = -INF;
    let alpha = -INF;
    const beta = INF;
    const q = ctx.queues[player];
    const ordered = getCandidateMoves(ctx, player, 0, -1);

    for (const idx of ordered) {
      ctx.board[idx] = player;
      q.push(idx);

      let score: number;
      if (checkWinAtCell(ctx.board, 3, 3, idx, player)) {
        score = WIN_SCORE;
      } else if (ctx.queues.X.length + ctx.queues.O.length >= 9) {
        score = 0;
      } else {
        score = -negamax(ctx, opp, 9, 1, -beta, -alpha);
      }

      q.pop();
      ctx.board[idx] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMove = idx;
      }
      if (score > alpha) alpha = score;
    }
    return bestMove;
  }

  // Infinite Mode (3x3 / 5x5 / 7x7): Time-bounded Iterative Deepening Alpha-Beta with TT + Fade awareness
  const ctx: SearchContext = {
    board: boardCopy,
    queues: { X: state.queues.X.slice(), O: state.queues.O.slice() },
    size: state.size,
    winLength: state.winLength,
    maxMarks: state.maxMarks,
    turnCap: state.turnCap,
    moveCount: state.moveCount,
    lines: getAllWinningLines(state.size, state.winLength),
    deadline: Date.now() + timeBudgetMs,
    aborted: false,
    nodes: 0,
    tt: new Map(),
    killers: new Map(),
    history: new Int32Array(boardCopy.length),
    rootPlayer: player,
    centerBonus: buildCenterBonus(state.size),
  };

  const maxDepth = state.size === 3 ? 11 : state.size === 5 ? 6 : 5;
  let globalBestMove = getCandidateMoves(ctx, player, 0, -1)[0];
  let lastIterationMove = globalBestMove;
  const q = ctx.queues[player];

  for (let depth = 1; depth <= maxDepth; depth++) {
    ctx.aborted = false;
    const candidates = getCandidateMoves(ctx, player, 0, lastIterationMove);
    let bestMoveThisDepth = candidates[0];
    let bestScoreThisDepth = -INF;
    let alpha = -INF;
    const beta = INF;

    for (let i = 0; i < candidates.length; i++) {
      const idx = candidates[i];
      ctx.board[idx] = player;
      q.push(idx);

      let score: number;
      if (checkWinAtCell(ctx.board, ctx.size, ctx.winLength, idx, player)) {
        score = WIN_SCORE;
      } else {
        let faded: number | null = null;
        if (ctx.maxMarks !== null && q.length > ctx.maxMarks) {
          faded = q.shift() ?? null;
          if (faded !== null) ctx.board[faded] = null;
        }
        score = -negamax(ctx, opp, depth - 1, 1, -beta, -alpha);
        if (faded !== null) {
          ctx.board[faded] = player;
          q.unshift(faded);
        }
      }

      q.pop();
      ctx.board[idx] = null;

      if (ctx.aborted) break;

      if (score > bestScoreThisDepth) {
        bestScoreThisDepth = score;
        bestMoveThisDepth = idx;
      }
      if (score > alpha) alpha = score;
    }

    if (!ctx.aborted) {
      globalBestMove = bestMoveThisDepth;
      lastIterationMove = bestMoveThisDepth;
      // Stop early once we proved a forced win
      if (bestScoreThisDepth >= WIN_SCORE - 50) {
        break;
      }
    } else {
      break;
    }

    if (Date.now() >= ctx.deadline) {
      break;
    }
  }

  return globalBestMove;
}

/**
 * Non-blocking async wrapper that lets the UI paint the "AI Thinking..." glass indicator
 * before running the budgeted synchronous search on the next tick.
 */
export function computeAiMoveAsync(
  state: GameState,
  difficulty: AiDifficulty,
  options: AiComputeOptions = {}
): Promise<number> {
  return new Promise((resolve) => {
    const delayMs = difficulty === 'easy' ? 220 : state.size > 3 ? 40 : 180;
    const timer = setTimeout(() => {
      const move = computeAiMove(state, difficulty, options);
      resolve(move);
    }, delayMs);
    // Avoid blocking Node exit in tests if needed
    if (typeof (timer as unknown as { unref?: () => void }).unref === 'function') {
      // keep active in app runtime
    }
  });
}
