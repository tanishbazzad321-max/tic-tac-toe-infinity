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
  coinsEarned: number;
  stakeDelta: number;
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
  coinsEarned,
  stakeDelta,
  onRematch,
  onHome,
  onChangeSetup,
}: ResultOverlayProps) {
  const { theme, reducedMotion } = useTheme();
  if (!visible) return null;

  const isWin = winner !== null;
  const accent = winner === 'X' ? theme.accentX : winner === 'O' ? theme.accentO : theme.fadeWarning;
  const headline = !isWin
    ? 'Draw'
    : opponent === 'ai'
      ? winner === 'X'
        ? 'Victory'
        : 'AI Wins'
      : `Player ${winner} Wins`;

  const subline = !isWin
    ? drawReason === 'turn_cap'
      ? `Turn cap reached after ${moveCount} moves`
      : drawReason === 'mutual_agreement'
        ? 'Mutual draw accepted'
        : 'Board full — evenly matched'
    : `Completed in ${moveCount} moves`;

  const totalCoinChange = coinsEarned + stakeDelta;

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
          radius={28}
          borderColor={accent}
          contentStyle={styles.card}
        >
          <View style={[styles.iconOrb, { backgroundColor: `${accent}1F`, borderColor: accent }]}>
            <Ionicons
              name={isWin ? (opponent === 'ai' && winner === 'O' ? 'hardware-chip' : 'trophy') : 'git-compare'}
              size={34}
              color={accent}
            />
          </View>

          <Text style={[styles.headline, { color: theme.textPrimary }]}>{headline}</Text>
          <Text style={[styles.subline, { color: theme.textSecondary }]}>{subline}</Text>

          <View style={styles.rewardsRow}>
            <View style={[styles.rewardPill, { backgroundColor: theme.glassTile, borderColor: theme.glassBorder }]}>
              <Ionicons name="sparkles" size={13} color={theme.accentPrimary} />
              <Text style={[styles.rewardText, { color: theme.textPrimary }]}>
                +{xpEarned} XP
              </Text>
            </View>
            <View style={[styles.rewardPill, { backgroundColor: theme.coinSoft, borderColor: `${theme.coinColor}55` }]}>
              <Ionicons name="ellipse" size={11} color={theme.coinColor} />
              <Text style={[styles.rewardText, { color: totalCoinChange >= 0 ? theme.coinColor : theme.danger }]}>
                {totalCoinChange >= 0 ? `+${totalCoinChange}` : `${totalCoinChange}`} Coins
              </Text>
            </View>
          </View>
          {stakeDelta !== 0 ? (
            <Text style={[styles.stakeNote, { color: stakeDelta > 0 ? theme.success : theme.danger }]}>
              {stakeDelta > 0 ? `Stake won: +${stakeDelta} bonus coins` : `Stake lost: ${stakeDelta} coins`}
            </Text>
          ) : null}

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
              <GlassButton label="Setup" icon="options-outline" style={{ flex: 1 }} onPress={onChangeSetup} />
              <GlassButton testID="result-home-btn" label="Home" icon="home-outline" style={{ flex: 1 }} onPress={onHome} />
            </View>
          </View>
        </GlassCard>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 40 },
  wrap: { width: '100%', maxWidth: 340 },
  card: { padding: 24, alignItems: 'center', gap: 10 },
  iconOrb: { width: 72, height: 72, borderRadius: 36, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  headline: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 28, letterSpacing: -0.5, textAlign: 'center' },
  subline: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 13.5, textAlign: 'center' },
  rewardsRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  rewardPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 7, borderRadius: 99, borderWidth: 1 },
  rewardText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 12.5, fontVariant: ['tabular-nums'] },
  stakeNote: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11.5 },
  actions: { width: '100%', gap: 10, marginTop: 6 },
  secondaryRow: { flexDirection: 'row', gap: 10 },
});
