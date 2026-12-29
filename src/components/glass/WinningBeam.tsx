import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Line } from 'react-native-svg';
import { WinEffectId } from '@/config/cosmetics';
import { BoardSize, WinLine } from '@/engine/types';
import { useTheme } from '@/theme/ThemeProvider';

interface WinningBeamProps {
  winLine: WinLine;
  boardSize: BoardSize;
  boardPixelSize: number;
  cellPitch: number;
  tileSize: number;
  padding: number;
  effect: WinEffectId;
}

const PARTICLE_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

function SparkParticle({
  cx,
  cy,
  angleDeg,
  color,
  delay,
  radius,
}: {
  cx: number;
  cy: number;
  angleDeg: number;
  color: string;
  delay: number;
  radius: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: 850, easing: Easing.out(Easing.cubic) })
    );
  }, [delay, progress]);

  const rad = (angleDeg * Math.PI) / 180;
  const style = useAnimatedStyle(() => {
    const dist = radius * progress.value;
    return {
      transform: [
        { translateX: Math.cos(rad) * dist },
        { translateY: Math.sin(rad) * dist },
        { scale: 1.2 - progress.value * 0.8 },
      ],
      opacity: progress.value < 0.7 ? 1 : (1 - progress.value) / 0.3,
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: cx - 4,
          top: cy - 4,
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: color,
          shadowColor: color,
          shadowOpacity: 0.9,
          shadowRadius: 6,
        },
        style,
      ]}
    />
  );
}

/**
 * Luminous multi-layer glowing beam drawn across the winning cells,
 * paired with lightweight celebration particles (auto-disabled under Reduced Motion).
 */
export function WinningBeam({
  winLine,
  boardSize,
  boardPixelSize,
  cellPitch,
  tileSize,
  padding,
  effect,
}: WinningBeamProps) {
  const { theme, reducedMotion } = useTheme();
  const beamOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    beamOpacity.value = withTiming(1, { duration: 240 });
    if (!reducedMotion) {
      pulse.value = withRepeat(
        withTiming(0.75, { duration: 750, easing: Easing.inOut(Easing.sin) }),
        -1,
        true
      );
    }
  }, [beamOpacity, pulse, reducedMotion]);

  const first = winLine.indices[0];
  const last = winLine.indices[winLine.indices.length - 1];
  const centerOf = (idx: number) => ({
    x: padding + (idx % boardSize) * cellPitch + tileSize / 2,
    y: padding + Math.floor(idx / boardSize) * cellPitch + tileSize / 2,
  });

  const p1 = centerOf(first);
  const p2 = centerOf(last);
  const midX = (p1.x + p2.x) / 2;
  const midY = (p1.y + p2.y) / 2;
  const beamColor = winLine.player === 'X' ? theme.accentX : theme.accentO;

  const animStyle = useAnimatedStyle(() => ({
    opacity: beamOpacity.value * pulse.value,
  }));

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { width: boardPixelSize, height: boardPixelSize, zIndex: 10 },
      ]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, animStyle]}>
        <Svg width={boardPixelSize} height={boardPixelSize}>
          {/* Outer diffused aura beam */}
          <Line
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke={beamColor}
            strokeWidth={22}
            strokeLinecap="round"
            opacity={0.3}
          />
          {/* Mid core glow */}
          <Line
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke={beamColor}
            strokeWidth={10}
            strokeLinecap="round"
            opacity={0.85}
          />
          {/* White specular filament */}
          <Line
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="#FFFFFF"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          {effect === 'zen_ring' ? (
            <>
              <Circle cx={midX} cy={midY} r={boardPixelSize * 0.24} stroke={beamColor} strokeWidth={2.5} fill="none" opacity={0.45} />
              <Circle cx={midX} cy={midY} r={boardPixelSize * 0.36} stroke="#FFFFFF" strokeWidth={1.5} fill="none" opacity={0.3} />
            </>
          ) : null}
        </Svg>
      </Animated.View>

      {!reducedMotion && (effect === 'sparkles' || effect === 'aurora_burst') ? (
        <View style={StyleSheet.absoluteFill}>
          {PARTICLE_ANGLES.map((angle, i) => (
            <SparkParticle
              key={angle}
              cx={midX}
              cy={midY}
              angleDeg={angle}
              color={
                effect === 'aurora_burst' && i % 2 === 1
                  ? theme.fadeWarning
                  : i % 3 === 0
                    ? '#FFFFFF'
                    : beamColor
              }
              delay={i * 22}
              radius={boardPixelSize * (effect === 'aurora_burst' ? 0.44 : 0.32)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}
