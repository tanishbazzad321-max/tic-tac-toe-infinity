import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { triggerTap } from '@/audio/haptics';
import { soundManager } from '@/audio/soundManager';
import { useTheme } from '@/theme/ThemeProvider';

export type GlassButtonVariant = 'primary' | 'glass' | 'ghost' | 'danger' | 'accentO';

interface GlassButtonProps {
  label: string;
  onPress: () => void;
  variant?: GlassButtonVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  compact?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityHint?: string;
  testID?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GlassButton({
  label,
  onPress,
  variant = 'glass',
  icon,
  iconRight,
  disabled = false,
  compact = false,
  fullWidth = false,
  style,
  textStyle,
  accessibilityHint,
  testID,
}: GlassButtonProps) {
  const { theme, reducedMotion } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const bgColor =
    variant === 'primary'
      ? theme.accentPrimary
      : variant === 'accentO'
        ? theme.accentO
        : variant === 'danger'
          ? theme.danger
          : variant === 'ghost'
            ? 'transparent'
            : theme.glassSurfaceElevated;

  const fgColor =
    variant === 'primary'
      ? theme.accentPrimaryText
      : variant === 'accentO' || variant === 'danger'
        ? '#FFFFFF'
        : theme.textPrimary;

  const borderColor =
    variant === 'ghost'
      ? 'transparent'
      : variant === 'primary' || variant === 'accentO' || variant === 'danger'
        ? 'rgba(255,255,255,0.34)'
        : theme.glassBorder;

  const webGlass =
    Platform.OS === 'web' && variant === 'glass'
      ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as ViewStyle)
      : undefined;

  return (
    <AnimatedPressable
      testID={testID}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      onPressIn={() => {
        if (!reducedMotion) {
          scale.value = withSpring(0.96, { damping: 18, stiffness: 360 });
        }
      }}
      onPressOut={() => {
        if (!reducedMotion) {
          scale.value = withSpring(1, { damping: 16, stiffness: 300 });
        }
      }}
      onPress={() => {
        triggerTap('light');
        soundManager.play('tap');
        onPress();
      }}
      style={[
        styles.button,
        compact ? styles.compact : styles.regular,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: variant === 'ghost' ? 0 : 1,
          opacity: disabled ? 0.5 : 1,
          shadowColor:
            variant === 'primary'
              ? theme.accentPrimary
              : variant === 'danger'
                ? theme.danger
                : theme.glassShadow,
          shadowOpacity: variant === 'ghost' ? 0 : 0.25,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
        },
        webGlass,
        animatedStyle,
        style,
      ]}
    >
      {variant !== 'ghost' ? (
        <View
          pointerEvents="none"
          style={[
            styles.specularRim,
            { opacity: variant === 'primary' ? 0.42 : theme.isDark ? 0.22 : 0.8 },
          ]}
        />
      ) : null}
      {icon ? <Ionicons name={icon} size={compact ? 16 : 19} color={fgColor} /> : null}
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          compact ? styles.labelCompact : styles.labelRegular,
          { color: fgColor },
          textStyle,
        ]}
      >
        {label}
      </Text>
      {iconRight ? <Ionicons name={iconRight} size={compact ? 15 : 18} color={fgColor} /> : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  regular: {
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 18,
    minHeight: 50,
  },
  compact: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 14,
    minHeight: 38,
  },
  fullWidth: {
    width: '100%',
  },
  specularRim: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 1,
    backgroundColor: '#FFFFFF',
  },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    letterSpacing: 0.2,
  },
  labelRegular: {
    fontSize: 15,
  },
  labelCompact: {
    fontSize: 13,
  },
});
