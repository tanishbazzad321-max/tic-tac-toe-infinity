import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Polygon } from 'react-native-svg';
import { MarkStyleId } from '@/config/cosmetics';
import { Player } from '@/engine/types';
import { useTheme } from '@/theme/ThemeProvider';

interface AnimatedMarkProps {
  player: Player;
  size: number;
  color: string;
  glowColor?: string;
  styleVariant?: MarkStyleId;
  isFading?: boolean;
  /** Disable entrance spring when rendering static previews (e.g. Cosmetics vault). */
  staticPreview?: boolean;
}

/**
 * Luminous SVG X/O marks with 5 distinct unlockable geometric styles and soft bloom glow.
 * Non-color shape differentiation keeps X and O unmistakably distinct for colorblind players.
 */
export function AnimatedMark({
  player,
  size,
  color,
  glowColor,
  styleVariant = 'classic_glow',
  isFading = false,
  staticPreview = false,
}: AnimatedMarkProps) {
  const { reducedMotion } = useTheme();
  const scale = useSharedValue(staticPreview || reducedMotion ? 1 : 0.35);
  const opacity = useSharedValue(staticPreview || reducedMotion ? 1 : 0);

  useEffect(() => {
    if (staticPreview || reducedMotion) {
      scale.value = 1;
      opacity.value = 1;
      return;
    }
    scale.value = withSpring(1, { damping: 14, stiffness: 260, mass: 0.7 });
    opacity.value = withTiming(1, { duration: 180 });
  }, [opacity, reducedMotion, scale, staticPreview]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const sw =
    styleVariant === 'rounded_pill'
      ? 14
      : styleVariant === 'double_line'
        ? 6
        : styleVariant === 'sharp_crystal'
          ? 9
          : 11;
  const lineCap = styleVariant === 'sharp_crystal' ? 'butt' : 'round';
  const bloom = glowColor ?? color;

  return (
    <Animated.View style={[styles.center, animStyle]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {player === 'X' ? (
          <G>
            {/* Soft outer bloom glow */}
            <G opacity={isFading ? 0.16 : 0.3}>
              <Line
                x1="22"
                y1="22"
                x2="78"
                y2="78"
                stroke={bloom}
                strokeWidth={sw + 10}
                strokeLinecap="round"
              />
              <Line
                x1="78"
                y1="22"
                x2="22"
                y2="78"
                stroke={bloom}
                strokeWidth={sw + 10}
                strokeLinecap="round"
              />
            </G>

            {styleVariant === 'double_line' ? (
              <G>
                <Line x1="20" y1="20" x2="80" y2="80" stroke={color} strokeWidth={13} strokeLinecap="round" />
                <Line x1="80" y1="20" x2="20" y2="80" stroke={color} strokeWidth={13} strokeLinecap="round" />
                <Line x1="20" y1="20" x2="80" y2="80" stroke="rgba(255,255,255,0.65)" strokeWidth={4} strokeLinecap="round" />
                <Line x1="80" y1="20" x2="20" y2="80" stroke="rgba(255,255,255,0.65)" strokeWidth={4} strokeLinecap="round" />
              </G>
            ) : styleVariant === 'prism_shard' ? (
              <G>
                <Polygon
                  points="50,38 22,10 10,22 38,50 10,78 22,90 50,62 78,90 90,78 62,50 90,22 78,10"
                  fill={color}
                />
                <Polygon
                  points="50,43 26,19 20,25 44,50 20,75 26,81 50,57 74,81 80,75 56,50 80,25 74,19"
                  fill="rgba(255,255,255,0.38)"
                />
              </G>
            ) : (
              <G>
                <Line x1="22" y1="22" x2="78" y2="78" stroke={color} strokeWidth={sw} strokeLinecap={lineCap} />
                <Line x1="78" y1="22" x2="22" y2="78" stroke={color} strokeWidth={sw} strokeLinecap={lineCap} />
                <Line
                  x1="24"
                  y1="24"
                  x2="76"
                  y2="76"
                  stroke="rgba(255,255,255,0.42)"
                  strokeWidth={Math.max(2, sw * 0.25)}
                  strokeLinecap={lineCap}
                />
              </G>
            )}
          </G>
        ) : (
          <G>
            {/* Soft outer bloom glow */}
            <Circle
              cx="50"
              cy="50"
              r="30"
              stroke={bloom}
              strokeWidth={sw + 10}
              fill="none"
              opacity={isFading ? 0.16 : 0.3}
            />

            {styleVariant === 'double_line' ? (
              <G>
                <Circle cx="50" cy="50" r="33" stroke={color} strokeWidth={5} fill="none" />
                <Circle cx="50" cy="50" r="23" stroke={color} strokeWidth={5} fill="none" />
                <Circle cx="50" cy="50" r="28" stroke="rgba(255,255,255,0.5)" strokeWidth={1.8} fill="none" />
              </G>
            ) : styleVariant === 'prism_shard' ? (
              <G>
                <Polygon
                  points="50,14 82,32 82,68 50,86 18,68 18,32"
                  stroke={color}
                  strokeWidth={10}
                  fill="none"
                  strokeLinejoin="round"
                />
                <Polygon
                  points="50,24 72,37 72,63 50,76 28,63 28,37"
                  stroke="rgba(255,255,255,0.42)"
                  strokeWidth={2.5}
                  fill="none"
                />
              </G>
            ) : styleVariant === 'sharp_crystal' ? (
              <G>
                <Circle cx="50" cy="50" r="30" stroke={color} strokeWidth={9} fill="none" />
                <Path
                  d="M 27 32 A 28 28 0 0 1 65 24"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth={3}
                  fill="none"
                  strokeLinecap="round"
                />
              </G>
            ) : (
              <G>
                <Circle cx="50" cy="50" r="30" stroke={color} strokeWidth={sw} fill="none" />
                <Path
                  d="M 28 36 A 26 26 0 0 1 63 26"
                  stroke="rgba(255,255,255,0.48)"
                  strokeWidth={Math.max(2, sw * 0.25)}
                  fill="none"
                  strokeLinecap="round"
                />
              </G>
            )}
          </G>
        )}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
