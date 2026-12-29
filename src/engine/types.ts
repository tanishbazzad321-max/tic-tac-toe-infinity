export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type BoardSize = 3 | 5 | 7;
export type GameMode = 'classic' | 'infinite';
export type OpponentType = 'local' | 'ai' | 'online';
export type AiDifficulty = 'easy' | 'medium' | 'hard';

export interface GameConfig {
  mode: GameMode;
  size: BoardSize;
  opponent: OpponentType;
  difficulty: AiDifficulty;
  firstPlayer?: Player;
}

export interface WinLine {
  player: Player;
  indices: number[];
}

export type GameStatus = 'playing' | 'won' | 'draw';
export type DrawReason = 'board_full' | 'turn_cap' | 'mutual_agreement' | null;

export interface GameState {
  mode: GameMode;
  size: BoardSize;
  winLength: number;
  /** Maximum active marks per player in Infinite Mode; null in Classic. */
  maxMarks: number | null;
  /** Turn cap before automatic draw in Infinite Mode; null in Classic. */
  turnCap: number | null;
  board: CellValue[];
  /** FIFO queues of cell indices placed by each player, oldest first. */
  queues: Record<Player, number[]>;
  currentPlayer: Player;
  moveCount: number;
  status: GameStatus;
  winner: Player | null;
  winLine: WinLine | null;
  drawReason: DrawReason;
  lastMoveIndex: number | null;
  /** Most recently faded cell index (used for ~180ms dissolve animation). */
  lastFadedIndex: number | null;
  lastFadedPlayer: Player | null;
  /** Monotonic sequence number for online server verification. */
  moveSeq: number;
  /** Historical move log for analytics / replay / draw checks. */
  history: { player: Player; index: number; fadedIndex: number | null }[];
}

export interface MoveResult {
  valid: boolean;
  reason?: 'game_over' | 'out_of_bounds' | 'occupied' | 'wrong_turn';
  state: GameState;
  fadedIndex: number | null;
}
