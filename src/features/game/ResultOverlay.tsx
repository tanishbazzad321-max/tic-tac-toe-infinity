import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { DrawReason, OpponentType, Player } from '@/engine/types';
import { useTheme } from '@/theme/ThemeProvider';

interface ResultOverlayProps {
  visible: boolean;
  winner: Player | null;
  drawReason: DrawReason;
  opponent: OpponentType;
  moveCount: number;
  xpEarned: number;
  onRematch: () => void;
  onHome: () => void;
  onChangeSetup: () => void;
}

export function ResultOverlay({
  visible,
  winner,
  drawReason,
  opponent,
  moveCount,
  xpEarned,
  onRematch,
  onHome,
  onChangeSetup,
}: ResultOverlayProps) {
  const { theme, reducedMotion } = useTheme();
  if (!visible) return null;

  const isWin = winner !== null;
  const accent = winner === 'X' ? theme.accentX : winner === 'O' ? theme.accentO : theme.fadeWarning;
  const headline = !isWin
    ? 'It’s a Draw!'
    : opponent === 'ai'
      ? winner === 'X'
        ? 'Victory!'
        : 'AI Wins!'
      : `Player ${winner} Wins!`;

  const subline = !isWin
    ? drawReason === 'turn_cap'
      ? `Turn cap reached after ${moveCount} moves`
      : drawReason === 'mutual_agreement'
        ? 'Draw accepted by mutual agreement'
        : 'Board full — perfectly matched!'
    : `Won in ${moveCount} crisp moves`;

  return (
    <Animated.View
      entering={reducedMotion ? undefined : FadeIn.duration(220)}
      style={[styles.overlay, { backgroundColor: theme.overlayScrim }]}
    >
      <Animated.View
        entering={reducedMotion ? undefined : ZoomIn.springify().damping(18).stiffness(240)}
        style={styles.wrap}
      >
        <GlassCard
          elevated
          radius={30}
          borderColor={accent}
          glowColor={accent}
          contentStyle={styles.card}
        >
          <View style={[styles.iconOrb, { backgroundColor: `${accent}24`, borderColor: accent }]}>
            <Ionicons
              name={isWin ? (opponent === 'ai' && winner === 'O' ? 'hardware-chip' : 'trophy') : 'git-compare'}
              size={34}
              color={accent}
            />
          </View>

          <Text style={[styles.headline, { color: theme.textPrimary }]}>{headline}</Text>
          <Text style={[styles.subline, { color: theme.textSecondary }]}>{subline}</Text>

          <View
            style={[
              styles.xpPill,
              {
                backgroundColor: theme.glassTile,
                borderColor: theme.glassBorder,
              },
            ]}
          >
            <Ionicons name="sparkles" size={14} color={theme.fadeWarning} />
            <Text style={[styles.xpText, { color: theme.textPrimary }]}>
              {xpEarned > 0 ? `+${xpEarned} XP earned` : 'Under 4 moves · 0 XP'}
            </Text>
          </View>

          <View style={styles.actions}>
            <GlassButton
              testID="result-rematch-btn"
              label="Rematch"
              variant="primary"
              icon="refresh"
              fullWidth
              onPress={onRematch}
            />
            <View style={styles.secondaryRow}>
              <GlassButton
                label="Setup"
                icon="options-outline"
                style={{ flex: 1 }}
                onPress={onChangeSetup}
              />
              <GlassButton
                testID="result-home-btn"
                label="Home"
                icon="home-outline"
                style={{ flex: 1 }}
                onPress={onHome}
              />
            </View>
          </View>
        </GlassCard>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 40,
  },
  wrap: {
    width: '100%',
    maxWidth: 340,
  },
  card: {
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  iconOrb: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  headline: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 28,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subline: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13.5,
    textAlign: 'center',
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
    marginVertical: 4,
  },
  xpText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 12.5,
    fontVariant: ['tabular-nums'],
  },
  actions: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
