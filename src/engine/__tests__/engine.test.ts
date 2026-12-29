import {
  acceptMutualDraw,
  applyMove,
  canOfferDraw,
  createInitialState,
  getFadePreviewIndex,
  getRuleSummary,
} from '../rules';

function playSeq(state: ReturnType<typeof createInitialState>, moves: number[]) {
  let curr = state;
  for (const idx of moves) {
    const res = applyMove(curr, idx);
    expect(res.valid).toBe(true);
    curr = res.state;
  }
  return curr;
}

describe('Core Game Engine — Classic & Infinite Rules', () => {
  it('handles Classic 3x3 horizontal, vertical, and diagonal wins', () => {
    const h = playSeq(createInitialState({ mode: 'classic', size: 3 }), [0, 3, 1, 4, 2]);
    expect(h.status).toBe('won');
    expect(h.winner).toBe('X');
    expect(h.winLine?.indices).toEqual([0, 1, 2]);

    const d = playSeq(createInitialState({ mode: 'classic', size: 3 }), [2, 0, 4, 1, 6]);
    expect(d.status).toBe('won');
    expect(d.winner).toBe('X');
    expect(d.winLine?.indices).toEqual([2, 4, 6]);
  });

  it('handles Classic 3x3 full-board draw and rejects illegal moves', () => {
    const drawn = playSeq(createInitialState({ mode: 'classic', size: 3 }), [0, 1, 2, 4, 3, 5, 7, 6, 8]);
    expect(drawn.status).toBe('draw');
    expect(drawn.drawReason).toBe('board_full');

    const post = applyMove(drawn, 0);
    expect(post.valid).toBe(false);
    expect(post.reason).toBe('game_over');

    const fresh = createInitialState({ mode: 'classic', size: 3 });
    expect(applyMove(fresh, -1).reason).toBe('out_of_bounds');
    expect(applyMove(fresh, 9).reason).toBe('out_of_bounds');
    const afterX = applyMove(fresh, 4).state;
    expect(applyMove(afterX, 4).reason).toBe('occupied');
    expect(applyMove(afterX, 0, 'X').reason).toBe('wrong_turn');
  });

  it('enforces FIFO active-mark limits and fade preview index in Infinite 3x3', () => {
    let s = createInitialState({ mode: 'infinite', size: 3 });
    expect(s.maxMarks).toBe(3);
    expect(s.turnCap).toBe(60);

    // X places 0, 1, 5 (no win); O places 3, 4, 8 (no win)
    s = playSeq(s, [0, 3, 1, 4, 5, 8]);
    expect(s.status).toBe('playing');
    expect(s.queues.X).toEqual([0, 1, 5]);
    expect(s.queues.O).toEqual([3, 4, 8]);
    expect(getFadePreviewIndex(s, 'X')).toBe(0);
    expect(getFadePreviewIndex(s, 'O')).toBe(3);

    // X places 7 -> oldest X mark (0) must fade
    const res = applyMove(s, 7);
    expect(res.valid).toBe(true);
    expect(res.fadedIndex).toBe(0);
    expect(res.state.board[0]).toBeNull();
    expect(res.state.queues.X).toEqual([1, 5, 7]);
    expect(getFadePreviewIndex(res.state, 'O')).toBe(3);
  });

  it('checks win BEFORE fade removal (winning move is never cancelled by fade)', () => {
    // Construct Infinite 3x3 where X has [0, 1, 5] and O has [3, 4, 8]
    // X's oldest mark is 0. Playing 2 completes [0, 1, 2] which MUST win immediately!
    let s = playSeq(createInitialState({ mode: 'infinite', size: 3 }), [0, 3, 1, 4, 5, 8]);
    expect(getFadePreviewIndex(s, 'X')).toBe(0);

    const winMove = applyMove(s, 2);
    expect(winMove.valid).toBe(true);
    expect(winMove.fadedIndex).toBeNull();
    expect(winMove.state.status).toBe('won');
    expect(winMove.state.winner).toBe('X');
    expect(winMove.state.board[0]).toBe('X');
    expect(winMove.state.winLine?.indices).toEqual([0, 1, 2]);
  });

  it('enforces max 4 active marks and connect 4 on Infinite 5x5 and 7x7', () => {
    const s5 = createInitialState({ mode: 'infinite', size: 5 });
    expect(s5.size).toBe(5);
    expect(s5.winLength).toBe(4);
    expect(s5.maxMarks).toBe(4);
    expect(s5.turnCap).toBe(100);
    expect(s5.board).toHaveLength(25);

    const s7 = createInitialState({ mode: 'infinite', size: 7 });
    expect(s7.size).toBe(7);
    expect(s7.winLength).toBe(4);
    expect(s7.maxMarks).toBe(4);
    expect(s7.turnCap).toBe(100);
    expect(s7.board).toHaveLength(49);
    expect(getRuleSummary('infinite', 7)).toContain('7×7');

    // Verify win-before-fade on 5x5 connect 4
    let g = playSeq(s5, [
      0, 20, // X:0, O:20
      1, 21, // X:1, O:21
      2, 22, // X:2, O:22
      10, 24, // X:10, O:24 (now X has 4 marks: [0,1,2,10], oldest is 0)
    ]);
    expect(getFadePreviewIndex(g, 'X')).toBe(0);
    // Playing 3 connects [0,1,2,3] BEFORE fading 0!
    const win5 = applyMove(g, 3);
    expect(win5.state.status).toBe('won');
    expect(win5.state.winner).toBe('X');
    expect(win5.fadedIndex).toBeNull();
  });

  it('enforces Infinite turn-cap draw and mutual draw offer after move 20', () => {
    let s = createInitialState({ mode: 'infinite', size: 3 });
    // Force near turn cap while keeping board legal
    s = { ...s, moveCount: 19 };
    expect(canOfferDraw(s)).toBe(false);
    const s20 = { ...s, moveCount: 20 };
    expect(canOfferDraw(s20)).toBe(true);
    const agreed = acceptMutualDraw(s20);
    expect(agreed.status).toBe('draw');
    expect(agreed.drawReason).toBe('mutual_agreement');

    // Turn cap triggers at 60 moves on 3x3
    const nearCap = { ...createInitialState({ mode: 'infinite', size: 3 }), moveCount: 59 };
    const capped = applyMove(nearCap, 0);
    expect(capped.state.status).toBe('draw');
    expect(capped.state.drawReason).toBe('turn_cap');
  });
});
