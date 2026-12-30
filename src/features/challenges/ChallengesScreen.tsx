import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { CoinPill } from '@/components/glass/CoinPill';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { ProgressRing } from '@/components/glass/ProgressRing';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ACHIEVEMENTS, AchievementTier } from '@/config/achievements';
import { useAppState } from '@/storage/AppStateProvider';
import {
  getDailyResetCountdown,
  getSeededDailyChallenges,
  getSeededWeeklyChallenges,
  getWeeklyResetCountdown,
} from '@/storage/challengeSeeder';
import { getAchievementProgressValue } from '@/storage/progression';
import { useTheme } from '@/theme/ThemeProvider';

const TIER_COLORS: Record<AchievementTier, string> = {
  low: '#34D399',
  medium: '#38BDF8',
  high: '#A78BFA',
  extreme: '#F59E0B',
};

const TIER_FILTERS: { id: 'all' | AchievementTier; label: string }[] = [
  { id: 'all', label: 'All (32)' },
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
  { id: 'extreme', label: 'Extreme' },
];

export function ChallengesScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { save, claimChallenge } = useAppState();
  const [tier, setTier] = useState<'all' | AchievementTier>('all');

  const dailies = getSeededDailyChallenges(save.dailyBucket.periodKey);
  const weeklies = getSeededWeeklyChallenges(save.weeklyBucket.periodKey);
  const filteredAch = ACHIEVEMENTS.filter((a) => tier === 'all' || a.tier === tier);

  const renderChallengeCard = (
    cadence: 'daily' | 'weekly',
    ch: ReturnType<typeof getSeededDailyChallenges>[number]
  ) => {
    const bucket = cadence === 'daily' ? save.dailyBucket : save.weeklyBucket;
    const prog = bucket.progress[ch.id] ?? 0;
    const claimed = bucket.claimedIds.includes(ch.id);
    const complete = prog >= ch.target;
    const tColor = TIER_COLORS[ch.tier];

    return (
      <GlassCard
        key={ch.id}
        radius={20}
        borderColor={complete && !claimed ? theme.coinColor : theme.glassBorder}
        contentStyle={styles.chRow}
      >
        <ProgressRing
          progress={Math.min(1, prog / ch.target)}
          size={50}
          strokeWidth={5}
          color={claimed ? theme.success : tColor}
        >
          <Text style={[styles.ringText, { color: theme.textPrimary }]}>
            {prog}/{ch.target}
          </Text>
        </ProgressRing>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={styles.titleRow}>
            <Text style={[styles.itemName, { color: theme.textPrimary }]} numberOfLines={1}>
              {ch.title}
            </Text>
            <View style={[styles.tierBadge, { backgroundColor: `${tColor}20` }]}>
              <Text style={[styles.tierText, { color: tColor }]}>{ch.tier.toUpperCase()}</Text>
            </View>
          </View>
          <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>{ch.description}</Text>
          <View style={styles.rewardLine}>
            <Text style={[styles.xpReward, { color: theme.accentPrimary }]}>+{ch.xpReward} XP</Text>
            <Text style={[styles.coinReward, { color: theme.coinColor }]}>
              ● +{ch.coinReward} Coins
            </Text>
          </View>
        </View>
        {claimed ? (
          <Text style={[styles.claimedTag, { color: theme.success }]}>CLAIMED</Text>
        ) : complete ? (
          <GlassButton
            label="Claim"
            compact
            variant="primary"
            onPress={() => claimChallenge(cadence, ch.id)}
          />
        ) : null}
      </GlassCard>
    );
  };

  return (
    <AmbientBackdrop>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 10, 20),
            paddingBottom: Math.max(insets.bottom + 28, 36),
          },
        ]}
      >
        <ScreenHeader
          title="Challenges & Badges"
          subtitle={`${save.unlockedAchievementIds.length}/${ACHIEVEMENTS.length} unlocked · Low → Extreme`}
          right={<CoinPill coins={save.coins} />}
        />

        {/* Daily Section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Daily Challenges</Text>
          <Text style={[styles.countdown, { color: theme.accentPrimary }]}>
            Resets {getDailyResetCountdown()}
          </Text>
        </View>
        {dailies.map((ch) => renderChallengeCard('daily', ch))}

        {/* Weekly Multi-Day Grinds */}
        <View style={[styles.sectionHeader, { marginTop: 10 }]}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Weekly Grinds</Text>
            <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
              Built to span multiple days across the week
            </Text>
          </View>
          <Text style={[styles.countdown, { color: theme.coinColor }]}>
            Resets {getWeeklyResetCountdown()}
          </Text>
        </View>
        {weeklies.map((ch) => renderChallengeCard('weekly', ch))}

        {/* 32 Tiered Achievements */}
        <View style={[styles.sectionHeader, { marginTop: 12 }]}>
          <View>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Achievements ({ACHIEVEMENTS.length})
            </Text>
            <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
              Up to 100× 7×7 Hard AI victories — massive Coin & XP payouts
            </Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
          {TIER_FILTERS.map((t) => {
            const active = tier === t.id;
            const accent = t.id === 'all' ? theme.accentPrimary : TIER_COLORS[t.id];
            return (
              <Pressable
                key={t.id}
                onPress={() => setTier(t.id)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? accent : theme.glassSurface,
                    borderColor: active ? accent : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.catText,
                    { color: active ? (t.id === 'all' ? theme.accentPrimaryText : '#0B1220') : theme.textSecondary },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredAch.map((def) => {
          const unlocked = save.unlockedAchievementIds.includes(def.id);
          const rawVal = getAchievementProgressValue(
            save.stats,
            save.unlockedAchievementIds.length,
            def
          );
          const val = Math.min(def.target, rawVal);
          const tColor = TIER_COLORS[def.tier];
          return (
            <GlassCard
              key={def.id}
              radius={20}
              borderColor={unlocked ? theme.success : def.tier === 'extreme' ? `${tColor}66` : theme.glassBorder}
              contentStyle={styles.chRow}
            >
              <ProgressRing
                progress={val / def.target}
                size={48}
                strokeWidth={5}
                color={unlocked ? theme.success : tColor}
              >
                <Ionicons
                  name={def.icon as keyof typeof Ionicons.glyphMap}
                  size={18}
                  color={unlocked ? theme.success : tColor}
                />
              </ProgressRing>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.titleRow}>
                  <Text style={[styles.itemName, { color: theme.textPrimary }]} numberOfLines={1}>
                    {def.title}
                  </Text>
                  <View style={[styles.tierBadge, { backgroundColor: `${tColor}20` }]}>
                    <Text style={[styles.tierText, { color: tColor }]}>{def.tier.toUpperCase()}</Text>
                  </View>
                </View>
                <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>{def.description}</Text>
                <View style={styles.rewardLine}>
                  <Text style={[styles.xpReward, { color: theme.accentPrimary }]}>+{def.xpReward} XP</Text>
                  <Text style={[styles.coinReward, { color: theme.coinColor }]}>
                    ● +{def.coinReward} Coins
                  </Text>
                </View>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.progText, { color: unlocked ? theme.success : theme.textPrimary }]}>
                  {unlocked ? 'DONE' : `${val}/${def.target}`}
                </Text>
              </View>
            </GlassCard>
          );
        })}
      </ScrollView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, gap: 10, maxWidth: 540, width: '100%', alignSelf: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 4 },
  sectionTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 17 },
  sectionSub: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 11.5, marginTop: 1 },
  countdown: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11.5, fontVariant: ['tabular-nums'] },
  chRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  ringText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 9.5, fontVariant: ['tabular-nums'] },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  itemName: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 14, flexShrink: 1 },
  tierBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  tierText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 8.5, letterSpacing: 0.7 },
  itemDesc: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 11.5 },
  rewardLine: { flexDirection: 'row', gap: 10, marginTop: 2 },
  xpReward: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11, fontVariant: ['tabular-nums'] },
  coinReward: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 11, fontVariant: ['tabular-nums'] },
  claimedTag: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 10, letterSpacing: 0.7 },
  catRow: { gap: 8, paddingVertical: 2 },
  catPill: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 99, borderWidth: 1 },
  catText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 11.5 },
  progText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 11.5, fontVariant: ['tabular-nums'] },
});
