import React from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassTile } from '@/components/glass/GlassTile';
import { WinningBeam } from '@/components/glass/WinningBeam';
import { BoardStyleId, MarkStyleId, WinEffectId } from '@/config/cosmetics';
import { getCellLabel, getFadePreviewSet } from '@/engine/rules';
import { GameState } from '@/engine/types';
import { useTheme } from '@/theme/ThemeProvider';

interface GameBoardProps {
  state: GameState;
  boardStyle: BoardStyleId;
  markStyle: MarkStyleId;
  winEffect: WinEffectId;
  inputDisabled: boolean;
  onCellPress: (index: number) => void;
  /** Optional fixed max pixel width for compact embeds or wide tablets. */
  maxBoardSize?: number;
}

/**
 * Synchronously computes exact geometry for 3x3, 5x5, and 7x7 boards so the board
 * renders cleanly on first frame with pixel-perfect WinningBeam alignment.
 */
export function GameBoard({
  state,
  boardStyle,
  markStyle,
  winEffect,
  inputDisabled,
  onCellPress,
  maxBoardSize = 400,
}: GameBoardProps) {
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();

  const size = state.size;
  const availableW = Math.min(width - 36, maxBoardSize);
  const availableH = Math.max(260, height - 310);
  const boardPixelSize = Math.floor(Math.min(availableW, availableH));
  const padding = size === 3 ? 14 : size === 5 ? 11 : 8;
  const gap = size === 3 ? 10 : size === 5 ? 7 : 4;
  const tileSize = Math.floor((boardPixelSize - padding * 2 - gap * (size - 1)) / size);
  const exactBoardPixel = padding * 2 + tileSize * size + gap * (size - 1);
  const cellPitch = tileSize + gap;

  const winSet = new Set(state.winLine?.indices ?? []);
  const fadePreview = getFadePreviewSet(state);

  return (
    <GlassCard
      elevated
      radius={size === 3 ? 30 : 24}
      borderColor={boardStyle === 'prism' ? theme.glassHighlight : theme.glassBorder}
      glowColor={state.winLine ? theme.winGlow : undefined}
      noPadding
      style={{ width: exactBoardPixel, height: exactBoardPixel, alignSelf: 'center' }}
    >
      <View
        testID={`game-board-${size}x${size}`}
        accessibilityLabel={`${size} by ${size} ${state.mode} board`}
        style={[
          styles.boardInner,
          {
            width: exactBoardPixel,
            height: exactBoardPixel,
            padding,
            gap,
          },
        ]}
      >
        {Array.from({ length: size }).map((_, r) => (
          <View key={r} style={[styles.row, { gap }]}>
            {Array.from({ length: size }).map((__, c) => {
              const idx = r * size + c;
              const val = state.board[idx];
              const isCurrentFade = fadePreview.current === idx;
              const isOtherFade = fadePreview.other === idx;
              const isAboutToFade = isCurrentFade || isOtherFade;
              const cellDesc = val
                ? `${getCellLabel(idx, size)}, ${val}${isAboutToFade ? ', fading soon' : ''}`
                : `${getCellLabel(idx, size)}, empty`;

              return (
                <GlassTile
                  key={idx}
                  value={val}
                  index={idx}
                  boardSize={size}
                  tileSize={tileSize}
                  boardStyle={boardStyle}
                  markStyle={markStyle}
                  isWinning={winSet.has(idx)}
                  isLastMove={state.lastMoveIndex === idx}
                  isAboutToFade={isAboutToFade}
                  isUrgentFade={isCurrentFade}
                  disabled={inputDisabled || state.status !== 'playing'}
                  accessibilityLabel={cellDesc}
                  onPress={onCellPress}
                />
              );
            })}
          </View>
        ))}

        {state.winLine ? (
          <WinningBeam
            winLine={state.winLine}
            boardSize={size}
            boardPixelSize={exactBoardPixel}
            cellPitch={cellPitch}
            tileSize={tileSize}
            padding={padding}
            effect={winEffect}
          />
        ) : null}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  boardInner: {
    position: 'relative',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
  },
});
