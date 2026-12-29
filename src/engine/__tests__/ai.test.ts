import { computeAiMove } from '../ai';
import { applyMove, createInitialState, getLegalMoves } from '../rules';
import { GameState, Player } from '../types';

/**
 * Exhaustively verifies that Hard AI NEVER loses in Classic 3x3 against ANY human move sequence!
 */
function assertAiNeverLoses(aiPlayer: Player) {
  let statesChecked = 0;

  function dfs(state: GameState) {
    statesChecked++;
    if (state.status !== 'playing') {
      expect(state.winner).not.toBe(aiPlayer === 'X' ? 'O' : 'X');
      return;
    }

    if (state.currentPlayer === aiPlayer) {
      const move = computeAiMove(state, 'hard');
      const res = applyMove(state, move);
      expect(res.valid).toBe(true);
      dfs(res.state);
    } else {
      for (const move of getLegalMoves(state)) {
        const res = applyMove(state, move);
        expect(res.valid).toBe(true);
        dfs(res.state);
      }
    }
  }

  dfs(createInitialState({ mode: 'classic', size: 3 }));
  return statesChecked;
}

describe('Unbeatable AI Engine', () => {
  it('mathematically proves Hard AI NEVER loses in Classic 3x3 (as X and as O)', () => {
    const asX = assertAiNeverLoses('X');
    const asO = assertAiNeverLoses('O');
    expect(asX).toBeGreaterThan(20);
    expect(asO).toBeGreaterThan(100);
  });

  it('takes immediate winning move even when oldest mark is queued to fade (win-before-fade)', () => {
    let s = createInitialState({ mode: 'infinite', size: 3 });
    for (const idx of [0, 3, 1, 4, 5, 8]) {
      s = applyMove(s, idx).state;
    }
    // X's turn, X owns [0,1,5], 0 is queued to fade, but 2 wins immediately!
    const move = computeAiMove(s, 'hard');
    expect(move).toBe(2);
    const res = applyMove(s, move);
    expect(res.state.status).toBe('won');
    expect(res.state.winner).toBe('X');
  });

  it('blocks immediate opponent threats in Infinite Mode', () => {
    let s = createInitialState({ mode: 'infinite', size: 3 });
    // X has 0 and 1, threatens 2. O must block 2!
    s = applyMove(s, 0).state;
    s = applyMove(s, 4).state;
    s = applyMove(s, 1).state;
    expect(computeAiMove(s, 'hard')).toBe(2);
    expect(computeAiMove(s, 'medium')).toBe(2);
  });

  it('returns legal moves well under the 500ms budget on 7x7 Infinite boards', () => {
    let s = createInitialState({ mode: 'infinite', size: 7 });
    // Seed a lively mid-game board
    for (const idx of [24, 17, 25, 18, 26, 16, 31, 10]) {
      s = applyMove(s, idx).state;
    }

    const start = Date.now();
    const move = computeAiMove(s, 'hard', { timeBudgetMs: 360 });
    const elapsed = Date.now() - start;

    expect(move).toBeGreaterThanOrEqual(0);
    expect(move).toBeLessThan(49);
    expect(s.board[move]).toBeNull();
    expect(elapsed).toBeLessThan(500);
  });

  it('detects immediate 4-in-a-row win on 5x5 Infinite board', () => {
    let s = createInitialState({ mode: 'infinite', size: 5 });
    for (const idx of [0, 20, 1, 21, 2, 22]) {
      s = applyMove(s, idx).state;
    }
    expect(computeAiMove(s, 'hard')).toBe(3);
  });

  it('always returns a legal move on Easy difficulty across all sizes', () => {
    for (const size of [3, 5, 7] as const) {
      const s = createInitialState({ mode: 'infinite', size });
      const move = computeAiMove(s, 'easy', { random: () => 0.42 });
      expect(getLegalMoves(s)).toContain(move);
    }
  });
});
