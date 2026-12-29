import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { triggerTap } from '@/audio/haptics';
import { soundManager } from '@/audio/soundManager';
import { useTheme } from '@/theme/ThemeProvider';

interface TiltCardProps {
  children: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel: string;
  testID?: string;
}

/**
 * Interactive Hero Mode Card with subtle 3D press tilt & spring scale.
 * Automatically disables tilt physics when Reduced Motion is active.
 */
export function TiltCard({ children, onPress, style, accessibilityLabel, testID }: TiltCardProps) {
  const { tiltEnabled, reducedMotion } = useTheme();
  const press = useSharedValue(1);
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);

  const pan = Gesture.Pan()
    .enabled(tiltEnabled)
    .minDistance(8)
    .onUpdate((e) => {
      rx.value = interpolate(e.y, [0, 120], [5, -5]);
      ry.value = interpolate(e.x, [0, 320], [-5, 5]);
    })
    .onFinalize(() => {
      rx.value = withSpring(0, { damping: 14, stiffness: 200 });
      ry.value = withSpring(0, { damping: 14, stiffness: 200 });
    });

  const animStyle = useAnimatedStyle(() => {
    if (!tiltEnabled) {
      return { transform: [{ scale: press.value }] };
    }
    return {
      transform: [
        { perspective: 900 },
        { rotateX: `${rx.value}deg` },
        { rotateY: `${ry.value}deg` },
        { scale: press.value },
      ],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[style, animStyle]}>
        <Pressable
          testID={testID}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          onPressIn={() => {
            if (!reducedMotion) press.value = withSpring(0.97, { damping: 16, stiffness: 320 });
          }}
          onPressOut={() => {
            if (!reducedMotion) press.value = withSpring(1, { damping: 15, stiffness: 260 });
          }}
          onPress={() => {
            triggerTap('light');
            soundManager.play('tap');
            onPress();
          }}
        >
          {children}
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}
