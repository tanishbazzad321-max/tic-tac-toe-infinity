import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeProvider';

interface GlassSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function GlassSheet({ visible, onClose, title, subtitle, children }: GlassSheetProps) {
  const { theme, reducedMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const webBlur =
    Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(28px) saturate(150%)', WebkitBackdropFilter: 'blur(28px) saturate(150%)' } as object)
      : undefined;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={[styles.backdrop, { backgroundColor: theme.overlayScrim }]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close dialog"
          accessibilityRole="button"
        />

        <Animated.View
          entering={reducedMotion ? undefined : SlideInDown.springify().damping(22).stiffness(240)}
          style={[
            styles.sheet,
            {
              backgroundColor: theme.isAmoled
                ? 'rgba(12, 14, 20, 0.96)'
                : theme.isDark
                  ? 'rgba(16, 23, 44, 0.92)'
                  : 'rgba(248, 251, 255, 0.94)',
              borderColor: theme.glassBorder,
              paddingBottom: Math.max(insets.bottom + 18, 28),
            },
            webBlur,
          ]}
        >
          {Platform.OS !== 'web' && !theme.isAmoled ? (
            <BlurView intensity={60} tint={theme.blurTint} style={StyleSheet.absoluteFill} />
          ) : null}

          <View style={[styles.handle, { backgroundColor: theme.glassHighlight, opacity: 0.45 }]} />

          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
              {subtitle ? (
                <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={[
                styles.closeBtn,
                {
                  backgroundColor: theme.glassSurfaceElevated,
                  borderColor: theme.glassBorder,
                },
              ]}
            >
              <Ionicons name="close" size={18} color={theme.textPrimary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
    paddingTop: 10,
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 99,
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingBottom: 14,
    gap: 12,
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 21,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 22,
    paddingBottom: 8,
    gap: 14,
  },
});
