import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppState } from '@/storage/AppStateProvider';
import { useTheme } from '@/theme/ThemeProvider';

export function GlassToastHost() {
  const { toasts, dismissToast } = useAppState();
  const { theme, reducedMotion } = useTheme();
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) return null;

  const visibleToasts = toasts.slice(-1);

  return (
    <View pointerEvents="box-none" style={[styles.host, { top: Math.max(insets.top + 8, 16) }]}>
      {visibleToasts.map((toast) => {
        const iconName: keyof typeof Ionicons.glyphMap =
          toast.tone === 'reward'
            ? 'trophy'
            : toast.tone === 'success'
              ? 'checkmark-circle'
              : toast.tone === 'warning'
                ? 'alert-circle'
                : 'sparkles';
        const tint =
          toast.tone === 'reward'
            ? theme.fadeWarning
            : toast.tone === 'success'
              ? theme.success
              : toast.tone === 'warning'
                ? theme.danger
                : theme.accentPrimary;

        return (
          <Animated.View
            key={toast.id}
            entering={reducedMotion ? undefined : FadeInUp.springify().damping(20)}
            exiting={reducedMotion ? undefined : FadeOutUp.duration(180)}
          >
            <Pressable
              onPress={() => dismissToast(toast.id)}
              accessibilityRole="alert"
              style={[
                styles.toast,
                {
                  backgroundColor: theme.isDark
                    ? 'rgba(18, 24, 42, 0.94)'
                    : 'rgba(255, 255, 255, 0.94)',
                  borderColor: tint,
                  shadowColor: tint,
                },
              ]}
            >
              <View style={[styles.iconPill, { backgroundColor: `${tint}26` }]}>
                <Ionicons name={iconName} size={18} color={tint} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
                  {toast.title}
                </Text>
                {toast.subtitle ? (
                  <Text style={[styles.subtitle, { color: theme.textSecondary }]} numberOfLines={2}>
                    {toast.subtitle}
                  </Text>
                ) : null}
              </View>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 999,
    gap: 8,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  iconPill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 13.5,
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    marginTop: 1,
  },
});
