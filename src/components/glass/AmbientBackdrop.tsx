import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';

interface OrbProps {
  id: string;
  color: string;
  size: number;
  baseX: number;
  baseY: number;
  driftX: number;
  driftY: number;
  duration: number;
  animate: boolean;
}

function AuroraOrb({ id, color, size, baseX, baseY, driftX, driftY, duration, animate }: OrbProps) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!animate) {
      tx.value = 0;
      ty.value = 0;
      scale.value = 1;
      return;
    }
    tx.value = withRepeat(
      withTiming(driftX, { duration, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    ty.value = withRepeat(
      withTiming(driftY, { duration: duration * 1.18, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    scale.value = withRepeat(
      withTiming(1.12, { duration: duration * 0.9, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, [animate, driftX, driftY, duration, scale, tx, ty]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: baseX - size / 2,
          top: baseY - size / 2,
          width: size,
          height: size,
        },
        style,
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 200 200">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity="1" />
            <Stop offset="48%" stopColor={color} stopOpacity="0.48" />
            <Stop offset="100%" stopColor={color} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="200" height="200" fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/**
 * GPU-friendly animated aurora mesh backdrop rendered behind every screen.
 * Preserves pure #000000 edges on Dark AMOLED while keeping gentle glass refraction cues.
 * Automatically freezes under Reduced Motion or minimal animation intensity.
 */
export function AmbientBackdrop({ children }: { children: React.ReactNode }) {
  const { theme, reducedMotion, animationIntensity } = useTheme();
  const { width, height } = useWindowDimensions();
  const animate = !reducedMotion && animationIntensity !== 'minimal';
  const [c1, c2, c3, c4] = theme.backdropMesh;
  const orbScale = animationIntensity === 'subtle' ? 0.55 : 1;
  const baseSize = Math.max(width, height) * (theme.isAmoled ? 0.62 : 0.72);

  return (
    <View style={[styles.container, { backgroundColor: theme.backdropGradient[0] }]}>
      <LinearGradient
        colors={theme.backdropGradient}
        locations={[0, 0.52, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <AuroraOrb
          id="orb1"
          color={c1}
          size={baseSize}
          baseX={width * 0.14}
          baseY={height * 0.16}
          driftX={26 * orbScale}
          driftY={18 * orbScale}
          duration={9200}
          animate={animate}
        />
        <AuroraOrb
          id="orb2"
          color={c2}
          size={baseSize * 0.96}
          baseX={width * 0.86}
          baseY={height * 0.42}
          driftX={-24 * orbScale}
          driftY={28 * orbScale}
          duration={11400}
          animate={animate}
        />
        <AuroraOrb
          id="orb3"
          color={c3}
          size={baseSize * 0.9}
          baseX={width * 0.24}
          baseY={height * 0.68}
          driftX={30 * orbScale}
          driftY={-22 * orbScale}
          duration={10600}
          animate={animate}
        />
        <AuroraOrb
          id="orb4"
          color={c4}
          size={baseSize * 0.75}
          baseX={width * 0.82}
          baseY={height * 0.86}
          driftX={-20 * orbScale}
          driftY={-18 * orbScale}
          duration={12200}
          animate={animate}
        />
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
});
