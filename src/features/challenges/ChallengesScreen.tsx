import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { ProgressRing } from '@/components/glass/ProgressRing';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ACHIEVEMENTS, AchievementCategory } from '@/config/achievements';
import { useAppState } from '@/storage/AppStateProvider';
import {
  getDailyResetCountdown,
  getSeededDailyChallenges,
  getSeededWeeklyChallenges,
  getWeeklyResetCountdown,
} from '@/storage/challengeSeeder';
import { getAchievementProgressValue } from '@/storage/progression';
import { useTheme } from '@/theme/ThemeProvider';

const CATS: { id: 'all' | AchievementCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'gameplay', label: 'Core' },
  { id: 'infinite', label: 'Infinite' },
  { id: 'ai', label: 'AI' },
  { id: 'collection', label: 'Meta' },
];

export function ChallengesScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { save, claimChallenge } = useAppState();
  const [cat, setCat] = useState<'all' | AchievementCategory>('all');

  const dailies = getSeededDailyChallenges(save.dailyBucket.periodKey);
  const weeklies = getSeededWeeklyChallenges(save.weeklyBucket.periodKey);
  const filteredAch = ACHIEVEMENTS.filter((a) => cat === 'all' || a.category === cat);

  return (
    <AmbientBackdrop>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 10, 20),
            paddingBottom: Math.max(insets.bottom + 24, 34),
          },
        ]}
      >
        <ScreenHeader
          title="Challenges & Badges"
          subtitle={`${save.unlockedAchievementIds.length}/${ACHIEVEMENTS.length} unlocked · 100% Offline`}
        />

        {/* Daily Section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Daily Challenges</Text>
          <Text style={[styles.countdown, { color: theme.accentPrimary }]}>
            Resets in {getDailyResetCountdown()}
          </Text>
        </View>
        {dailies.map((ch) => {
          const prog = save.dailyBucket.progress[ch.id] ?? 0;
          const claimed = save.dailyBucket.claimedIds.includes(ch.id);
          const complete = prog >= ch.target;
          return (
            <GlassCard key={ch.id} radius={20} contentStyle={styles.chRow}>
              <ProgressRing progress={prog / ch.target} size={46} strokeWidth={5} color={complete ? theme.success : theme.accentPrimary}>
                <Text style={[styles.ringText, { color: theme.textPrimary }]}>
                  {prog}/{ch.target}
                </Text>
              </ProgressRing>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemName, { color: theme.textPrimary }]}>{ch.title}</Text>
                <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                  {ch.description} · +{ch.xpReward} XP
                </Text>
              </View>
              {claimed ? (
                <Text style={[styles.claimedTag, { color: theme.success }]}>CLAIMED</Text>
              ) : complete ? (
                <GlassButton
                  label="Claim"
                  compact
                  variant="primary"
                  onPress={() => claimChallenge('daily', ch.id)}
                />
              ) : null}
            </GlassCard>
          );
        })}

        {/* Weekly Section */}
        <View style={[styles.sectionHeader, { marginTop: 6 }]}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Weekly Challenges</Text>
          <Text style={[styles.countdown, { color: theme.fadeWarning }]}>
            Resets in {getWeeklyResetCountdown()}
          </Text>
        </View>
        {weeklies.map((ch) => {
          const prog = save.weeklyBucket.progress[ch.id] ?? 0;
          const claimed = save.weeklyBucket.claimedIds.includes(ch.id);
          const complete = prog >= ch.target;
          return (
            <GlassCard key={ch.id} radius={20} contentStyle={styles.chRow}>
              <ProgressRing progress={prog / ch.target} size={46} strokeWidth={5} color={complete ? theme.success : theme.fadeWarning}>
                <Text style={[styles.ringText, { color: theme.textPrimary }]}>
                  {prog}/{ch.target}
                </Text>
              </ProgressRing>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemName, { color: theme.textPrimary }]}>{ch.title}</Text>
                <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                  {ch.description} · +{ch.xpReward} XP
                </Text>
              </View>
              {claimed ? (
                <Text style={[styles.claimedTag, { color: theme.success }]}>CLAIMED</Text>
              ) : complete ? (
                <GlassButton
                  label="Claim"
                  compact
                  variant="primary"
                  onPress={() => claimChallenge('weekly', ch.id)}
                />
              ) : null}
            </GlassCard>
          );
        })}

        {/* Achievements */}
        <View style={[styles.sectionHeader, { marginTop: 10 }]}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Achievements</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
          {CATS.map((c) => {
            const active = cat === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => setCat(c.id)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? theme.accentPrimary : theme.glassSurface,
                    borderColor: active ? 'rgba(255,255,255,0.4)' : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.catText,
                    { color: active ? theme.accentPrimaryText : theme.textSecondary },
                  ]}
                >
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredAch.map((def) => {
          const unlocked = save.unlockedAchievementIds.includes(def.id);
          const val = Math.min(
            def.target,
            getAchievementProgressValue(save.stats, save.unlockedAchievementIds.length, def)
          );
          return (
            <GlassCard
              key={def.id}
              radius={20}
              borderColor={unlocked ? theme.success : theme.glassBorder}
              contentStyle={styles.chRow}
            >
              <ProgressRing
                progress={val / def.target}
                size={46}
                strokeWidth={5}
                color={unlocked ? theme.success : theme.accentPrimary}
              >
                <Ionicons
                  name={def.icon as keyof typeof Ionicons.glyphMap}
                  size={18}
                  color={unlocked ? theme.success : theme.textSecondary}
                />
              </ProgressRing>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemName, { color: theme.textPrimary }]}>{def.title}</Text>
                <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                  {def.description}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.xpText, { color: unlocked ? theme.success : theme.accentPrimary }]}>
                  +{def.xpReward} XP
                </Text>
                <Text style={[styles.progText, { color: theme.textMuted }]}>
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
  scroll: { paddingHorizontal: 18, gap: 10, maxWidth: 520, width: '100%', alignSelf: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  sectionTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 17 },
  countdown: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 12, fontVariant: ['tabular-nums'] },
  chRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 },
  ringText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 10, fontVariant: ['tabular-nums'] },
  itemName: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 14.5 },
  itemDesc: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 12, marginTop: 2 },
  claimedTag: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 10.5, letterSpacing: 0.7 },
  catRow: { gap: 8, paddingVertical: 2 },
  catPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, borderWidth: 1 },
  catText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 12.5 },
  xpText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 12, fontVariant: ['tabular-nums'] },
  progText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 10.5, fontVariant: ['tabular-nums'] },
});
