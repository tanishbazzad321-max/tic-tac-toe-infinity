import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  elevated?: boolean;
  radius?: number;
  borderColor?: string;
  glowColor?: string;
  noPadding?: boolean;
}

/**
 * Multi-tier Liquid Frosted Glass card featuring:
 *  - expo-blur frosted backdrop (graceful translucent sheen on Web)
 *  - Tinted translucent fill matched to active theme
 *  - 1px specular rim border + inner top-left highlight simulating glass thickness
 *  - Soft color-tinted ambient elevation shadow
 */
export function GlassCard({
  children,
  style,
  contentStyle,
  elevated = false,
  radius = 24,
  borderColor,
  glowColor,
  noPadding = false,
}: GlassCardProps) {
  const { theme } = useTheme();
  const surface = elevated ? theme.glassSurfaceElevated : theme.glassSurface;
  const resolvedBorder = borderColor ?? theme.glassBorder;
  const webBlur = Platform.OS === 'web'
    ? ({ backdropFilter: `blur(${theme.isAmoled ? 18 : 24}px) saturate(145%)`, WebkitBackdropFilter: `blur(${theme.isAmoled ? 18 : 24}px) saturate(145%)` } as ViewStyle)
    : undefined;

  return (
    <View
      style={[
        styles.shadowWrap,
        {
          borderRadius: radius,
          shadowColor: glowColor ?? theme.glassShadow,
          shadowOpacity: glowColor ? 0.32 : theme.isDark ? 0.45 : 0.22,
          shadowRadius: elevated ? 26 : 18,
          shadowOffset: { width: 0, height: elevated ? 12 : 8 },
          elevation: elevated ? 8 : 4,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.clip,
          {
            borderRadius: radius,
            borderColor: resolvedBorder,
            borderWidth: 1,
            backgroundColor: surface,
          },
          webBlur,
        ]}
      >
        {Platform.OS !== 'web' && !theme.isAmoled ? (
          <BlurView
            intensity={elevated ? theme.blurIntensity + 10 : theme.blurIntensity}
            tint={theme.blurTint}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        {/* Subtle inner top-to-bottom specular sheen */}
        <LinearGradient
          pointerEvents="none"
          colors={[
            theme.isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.48)',
            'rgba(255,255,255,0.0)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 0.65 }}
          style={[StyleSheet.absoluteFill, { borderRadius: radius }]}
        />

        {/* Crisp inner top highlight line conveying physical glass rim thickness */}
        <View
          pointerEvents="none"
          style={[
            styles.topHighlight,
            {
              backgroundColor: theme.glassHighlight,
              opacity: theme.isDark ? 0.24 : 0.75,
              marginHorizontal: Math.max(12, radius * 0.65),
            },
          ]}
        />

        <View style={[!noPadding && styles.content, contentStyle]}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    position: 'relative',
  },
  clip: {
    overflow: 'hidden',
    position: 'relative',
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    zIndex: 2,
  },
  content: {
    padding: 18,
  },
});
