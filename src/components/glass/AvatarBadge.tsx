import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AvatarId, FrameId } from '@/config/cosmetics';
import { useTheme } from '@/theme/ThemeProvider';

const AVATAR_ICON: Record<AvatarId, keyof typeof Ionicons.glyphMap> = {
  infinity: 'infinite',
  nova: 'sparkles',
  crystal: 'diamond',
  orbit: 'planet',
  bolt: 'flash',
  prism: 'prism',
  lotus: 'flower',
  crown: 'ribbon',
};

interface AvatarBadgeProps {
  avatarId: AvatarId;
  frameId: FrameId;
  size?: number;
}

export function AvatarBadge({ avatarId, frameId, size = 40 }: AvatarBadgeProps) {
  const { theme } = useTheme();
  const ringColors: [string, string] =
    frameId === 'gold_rim'
      ? ['#FDE68A', '#D97706']
      : frameId === 'aurora'
        ? [theme.accentX, '#A855F7']
        : frameId === 'prism_halo'
          ? [theme.accentX, theme.accentO]
          : frameId === 'amoled_edge'
            ? ['#FFFFFF', '#64748B']
            : [theme.glassHighlight, theme.glassBorder];

  return (
    <LinearGradient
      colors={ringColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.outer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          padding: frameId === 'glass' ? 1.5 : 2.5,
        },
      ]}
    >
      <View
        style={[
          styles.inner,
          {
            borderRadius: size / 2,
            backgroundColor: theme.isDark ? '#0F172A' : '#FFFFFF',
          },
        ]}
      >
        <Ionicons
          name={AVATAR_ICON[avatarId] ?? 'infinite'}
          size={size * 0.48}
          color={theme.accentPrimary}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
