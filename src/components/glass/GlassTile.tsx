import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { BoardStyleId, MarkStyleId } from '@/config/cosmetics';
import { CellValue } from '@/engine/types';
import { useTheme } from '@/theme/ThemeProvider';
import { AnimatedMark } from './AnimatedMark';

interface GlassTileProps {
  value: CellValue;
  index: number;
  boardSize: number;
  tileSize: number;
  boardStyle: BoardStyleId;
  markStyle: MarkStyleId;
  isWinning: boolean;
  isLastMove: boolean;
  /** True when this mark is next in FIFO queue to fade on its owner's next non-winning move. */
  isAboutToFade: boolean;
  /** True if this tile belongs to the player whose turn it currently is AND will fade next turn. */
  isUrgentFade: boolean;
  disabled: boolean;
  accessibilityLabel: string;
  onPress: (index: number) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GlassTile({
  value,
  index,
  boardSize,
  tileSize,
  boardStyle,
  markStyle,
  isWinning,
  isLastMove,
  isAboutToFade,
  isUrgentFade,
  disabled,
  accessibilityLabel,
  onPress,
}: GlassTileProps) {
  const { theme, reducedMotion } = useTheme();
  const pressScale = useSharedValue(1);
  const fadePulse = useSharedValue(1);

  useEffect(() => {
    if (isAboutToFade && !reducedMotion) {
      fadePulse.value = withRepeat(
        withTiming(0.46, {
          duration: isUrgentFade ? 680 : 1050,
          easing: Easing.inOut(Easing.sin),
        }),
        -1,
        true
      );
    } else {
      fadePulse.value = isAboutToFade ? 0.65 : 1;
    }
  }, [fadePulse, isAboutToFade, isUrgentFade, reducedMotion]);

  const containerAnim = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const markAnim = useAnimatedStyle(() => ({
    opacity: fadePulse.value,
  }));

  const radius = boardSize === 3 ? 20 : boardSize === 5 ? 14 : 10;
  const markSize = tileSize * (boardSize === 3 ? 0.56 : boardSize === 5 ? 0.6 : 0.64);
  const showFadeBadge = isAboutToFade && boardSize <= 5;

  const borderColor = isWinning
    ? theme.winGlow
    : isAboutToFade
      ? theme.fadeWarning
      : isLastMove
        ? value === 'X'
          ? theme.accentX
          : theme.accentO
        : boardStyle === 'prism'
          ? theme.glassHighlight
          : boardStyle === 'minimal'
            ? theme.isDark
              ? 'rgba(255,255,255,0.12)'
              : 'rgba(15,23,42,0.10)'
            : theme.glassBorder;

  const bgColor = isWinning
    ? value === 'X'
      ? theme.accentXSoft
      : theme.accentOSoft
    : isAboutToFade
      ? theme.fadeWarningBg
      : boardStyle === 'minimal'
        ? 'transparent'
        : theme.glassTile;

  const borderWidth = isWinning ? 2 : isAboutToFade ? 1.5 : boardStyle === 'beveled' ? 1.5 : 1;
  const borderStyle = isAboutToFade ? 'dashed' : 'solid';

  return (
    <AnimatedPressable
      testID={`board-tile-${index}`}
      disabled={disabled || value !== null}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={
        value === null
          ? 'Double tap to place your mark'
          : isAboutToFade
            ? 'Oldest mark — will fade on next non-winning turn'
            : undefined
      }
      accessibilityState={{ disabled: disabled || value !== null, selected: isWinning }}
      onPressIn={() => {
        if (!reducedMotion && value === null && !disabled) {
          pressScale.value = withSpring(0.94, { damping: 16, stiffness: 360 });
        }
      }}
      onPressOut={() => {
        if (!reducedMotion) {
          pressScale.value = withSpring(1, { damping: 15, stiffness: 280 });
        }
      }}
      onPress={() => onPress(index)}
      style={[
        styles.tile,
        {
          width: tileSize,
          height: tileSize,
          borderRadius: radius,
          backgroundColor: bgColor,
          borderColor,
          borderWidth,
          borderStyle,
          shadowColor: isWinning
            ? theme.winGlow
            : boardStyle === 'beveled'
              ? theme.glassShadow
              : 'transparent',
          shadowOpacity: isWinning ? 0.55 : boardStyle === 'beveled' ? 0.28 : 0,
          shadowRadius: isWinning ? 16 : 6,
          shadowOffset: { width: 0, height: isWinning ? 0 : 4 },
        },
        containerAnim,
      ]}
    >
      {/* Top specular bevel line */}
      {boardStyle !== 'minimal' ? (
        <View
          pointerEvents="none"
          style={[
            styles.innerRim,
            {
              borderRadius: Math.max(4, radius - 2),
              borderTopColor: theme.isDark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.92)',
              borderBottomColor: theme.isDark ? 'rgba(0,0,0,0.28)' : 'rgba(15,23,42,0.06)',
              borderTopWidth: boardStyle === 'beveled' ? 2 : 1,
              borderBottomWidth: boardStyle === 'beveled' ? 2 : 0,
            },
          ]}
        />
      ) : null}

      {/* Non-color fade telegraph badge */}
      {isAboutToFade ? (
        <View
          testID={`fade-indicator-${index}`}
          pointerEvents="none"
          style={[
            styles.fadeBadge,
            {
              backgroundColor: theme.fadeWarning,
              top: boardSize === 7 ? 2 : 5,
              right: boardSize === 7 ? 2 : 5,
              paddingHorizontal: showFadeBadge ? 5 : 2,
              height: showFadeBadge ? 15 : 8,
            },
          ]}
        >
          {showFadeBadge ? (
            <>
              <Ionicons name="hourglass-outline" size={9} color={theme.isDark ? '#0F172A' : '#FFFFFF'} />
              {boardSize === 3 ? (
                <Text style={[styles.fadeText, { color: theme.isDark ? '#0F172A' : '#FFFFFF' }]}>
                  NEXT
                </Text>
              ) : null}
            </>
          ) : null}
        </View>
      ) : null}

      {/* Self-drawing animated mark */}
      {value ? (
        <Animated.View style={[styles.markWrap, markAnim]}>
          <AnimatedMark
            player={value}
            size={markSize}
            styleVariant={markStyle}
            color={value === 'X' ? theme.accentX : theme.accentO}
            glowColor={isWinning ? theme.winGlow : undefined}
            isFading={isAboutToFade}
          />
        </Animated.View>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  innerRim: {
    ...StyleSheet.absoluteFillObject,
    borderLeftWidth: 0,
    borderRightWidth: 0,
  },
  markWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fadeBadge: {
    position: 'absolute',
    borderRadius: 99,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    zIndex: 4,
  },
  fadeText: {
    fontSize: 8,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    letterSpacing: 0.4,
  },
});
