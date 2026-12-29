import { render } from '@testing-library/react-native';
import React from 'react';
import { applyMove, createInitialState } from '@/engine/rules';
import { GameBoard } from '@/features/game/GameBoard';
import { ThemeProvider } from '@/theme/ThemeProvider';

describe('First-Load Board Rendering & Accessibility', () => {
  it('renders 5x5 board synchronously on first load with 25 accessible tiles', () => {
    const state = createInitialState({ mode: 'infinite', size: 5 });
    const { getByTestId, getAllByRole } = render(
      <ThemeProvider initialThemeId="dark">
        <GameBoard
          state={state}
          boardStyle="frosted"
          markStyle="classic_glow"
          winEffect="sparkles"
          inputDisabled={false}
          onCellPress={jest.fn()}
        />
      </ThemeProvider>
    );

    expect(getByTestId('game-board-5x5')).toBeTruthy();
    expect(getByTestId('board-tile-24')).toBeTruthy();
    expect(getAllByRole('button')).toHaveLength(25);
  });

  it('renders 7x7 board synchronously on first load with 49 accessible tiles', () => {
    const state = createInitialState({ mode: 'infinite', size: 7 });
    const { getByTestId, getAllByRole } = render(
      <ThemeProvider initialThemeId="amoled" initialReducedMotion={true}>
        <GameBoard
          state={state}
          boardStyle="beveled"
          markStyle="sharp_crystal"
          winEffect="zen_ring"
          inputDisabled={false}
          onCellPress={jest.fn()}
        />
      </ThemeProvider>
    );

    expect(getByTestId('game-board-7x7')).toBeTruthy();
    expect(getByTestId('board-tile-48')).toBeTruthy();
    expect(getAllByRole('button')).toHaveLength(49);
  });

  it('shows non-color fade telegraph indicator and screen-reader hint when mark will fade next', () => {
    let state = createInitialState({ mode: 'infinite', size: 3 });
    for (const idx of [0, 3, 1, 4, 5, 8]) {
      state = applyMove(state, idx).state;
    }

    const { getByTestId } = render(
      <ThemeProvider initialThemeId="light" initialReducedMotion={true}>
        <GameBoard
          state={state}
          boardStyle="frosted"
          markStyle="classic_glow"
          winEffect="sparkles"
          inputDisabled={false}
          onCellPress={jest.fn()}
        />
      </ThemeProvider>
    );

    // Non-color fade indicator badge rendered on both players' oldest queued marks
    expect(getByTestId('fade-indicator-0')).toBeTruthy();
    expect(getByTestId('fade-indicator-3')).toBeTruthy();
    const tile0 = getByTestId('board-tile-0');
    expect(tile0.props.accessibilityLabel).toContain('fading soon');
  });
});
