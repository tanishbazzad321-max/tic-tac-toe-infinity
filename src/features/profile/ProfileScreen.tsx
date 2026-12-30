import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { AvatarBadge } from '@/components/glass/AvatarBadge';
import { CoinPill } from '@/components/glass/CoinPill';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { ProgressRing } from '@/components/glass/ProgressRing';
import { ScreenHeader } from '@/components/ScreenHeader';
import { AVATAR_COSMETICS, FRAME_COSMETICS } from '@/config/cosmetics';
import { useAppState } from '@/storage/AppStateProvider';
import { getLevelInfo, isCosmeticUnlocked } from '@/storage/progression';
import { useTheme } from '@/theme/ThemeProvider';

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { save, updateProfile, exportCode, importCode, pushToast } = useAppState();
  const [nickname, setNickname] = useState(save.profile.nickname);
  const [restoreInput, setRestoreInput] = useState('');
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const levelInfo = getLevelInfo(save.xp);
  const winRate =
    save.stats.totalMatches > 0
      ? Math.round((save.stats.totalWins / save.stats.totalMatches) * 100)
      : 0;

  const handleSaveNickname = () => {
    updateProfile({ nickname });
    pushToast({ title: 'Nickname Saved', subtitle: `Playing as ${nickname.trim() || 'Player'}`, tone: 'success' });
  };

  const handleExport = async () => {
    const code = exportCode();
    await Clipboard.setStringAsync(code);
    pushToast({ title: 'Save Code Copied', subtitle: 'Store it safely to restore progress anytime.', tone: 'info' });
  };

  const handleRestore = () => {
    const res = importCode(restoreInput);
    if (!res.ok) {
      setRestoreError(res.error);
    } else {
      setRestoreError(null);
      setRestoreInput('');
    }
  };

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
          title="Profile"
          subtitle={`Local Player · ${save.profile.playerTag}`}
          right={<CoinPill coins={save.coins} />}
        />

        {/* Identity Card */}
        <GlassCard elevated radius={26} contentStyle={styles.identityCard}>
          <ProgressRing progress={levelInfo.progress} size={86} strokeWidth={6}>
            <AvatarBadge avatarId={save.profile.avatarId} frameId={save.profile.frameId} size={66} />
          </ProgressRing>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={[styles.levelLine, { color: theme.accentPrimary }]}>
              LEVEL {levelInfo.level} · {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP
            </Text>
            <View style={styles.nameRow}>
              <TextInput
                value={nickname}
                onChangeText={setNickname}
                maxLength={18}
                placeholder="Your nickname"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.glassTile,
                    borderColor: theme.glassBorder,
                  },
                ]}
              />
              <GlassButton label="Save" compact variant="primary" onPress={handleSaveNickname} />
            </View>
            <Text style={[styles.tagText, { color: theme.textMuted }]}>
              Tag {save.profile.playerTag} · Total Coins Earned: {save.stats.totalCoinsEarned.toLocaleString()}
            </Text>
          </View>
        </GlassCard>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {[
            { label: 'Matches', value: String(save.stats.totalMatches) },
            { label: 'Win Rate', value: `${winRate}%` },
            { label: 'W / L / D', value: `${save.stats.totalWins}/${save.stats.totalLosses}/${save.stats.draws}` },
            { label: 'Best Streak', value: String(save.stats.bestStreak) },
            { label: 'Medium AI Wins', value: String(save.stats.aiMediumWins) },
            { label: 'Hard 7×7 Wins', value: String(save.stats.aiHard7Wins) },
            { label: 'Hard 5×5 Wins', value: String(save.stats.aiHard5Wins) },
            { label: 'Total Fades', value: String(save.stats.fadesTriggered) },
          ].map((stat) => (
            <GlassCard key={stat.label} radius={18} style={{ width: '48.2%' }} contentStyle={styles.statCard}>
              <Text style={[styles.statVal, { color: theme.textPrimary }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{stat.label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* Quick Avatar & Frame Picker */}
        <GlassCard radius={22} contentStyle={{ gap: 12 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Avatar & Frame</Text>
          <View style={styles.pickerRow}>
            {AVATAR_COSMETICS.map((av) => {
              const unlocked = isCosmeticUnlocked(av, save);
              const selected = save.profile.avatarId === av.id;
              return (
                <Pressable
                  key={av.id}
                  disabled={!unlocked}
                  onPress={() => updateProfile({ avatarId: av.id })}
                  style={[
                    styles.pickItem,
                    {
                      borderColor: selected ? theme.accentPrimary : theme.glassBorder,
                      opacity: unlocked ? 1 : 0.4,
                    },
                  ]}
                >
                  <AvatarBadge avatarId={av.id} frameId={save.profile.frameId} size={36} />
                </Pressable>
              );
            })}
          </View>
          <View style={styles.frameRow}>
            {FRAME_COSMETICS.map((fr) => {
              const unlocked = isCosmeticUnlocked(fr, save);
              const selected = save.profile.frameId === fr.id;
              return (
                <Pressable
                  key={fr.id}
                  disabled={!unlocked}
                  onPress={() => updateProfile({ frameId: fr.id })}
                  style={[
                    styles.framePill,
                    {
                      borderColor: selected ? theme.accentPrimary : theme.glassBorder,
                      backgroundColor: selected ? theme.accentXSoft : theme.glassTile,
                      opacity: unlocked ? 1 : 0.4,
                    },
                  ]}
                >
                  <Text style={[styles.frameText, { color: theme.textPrimary }]}>{fr.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Backup / Restore Save Code */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Backup / Restore</Text>
          <Text style={[styles.helper, { color: theme.textSecondary }]}>
            Export your entire local profile, XP, stats, and cosmetics as a checksummed Save Code.
          </Text>
          <GlassButton label="Copy Save Code" icon="copy-outline" fullWidth onPress={handleExport} />
          <TextInput
            value={restoreInput}
            onChangeText={(t) => {
              setRestoreInput(t);
              if (restoreError) setRestoreError(null);
            }}
            placeholder="Paste TTTI1… save code to restore"
            placeholderTextColor={theme.textMuted}
            multiline
            style={[
              styles.restoreInput,
              {
                color: theme.textPrimary,
                backgroundColor: theme.glassTile,
                borderColor: restoreError ? theme.danger : theme.glassBorder,
              },
            ]}
          />
          {restoreError ? (
            <Text style={[styles.errorText, { color: theme.danger }]}>{restoreError}</Text>
          ) : null}
          <GlassButton
            label="Restore Save Code"
            icon="cloud-download-outline"
            variant="glass"
            fullWidth
            disabled={restoreInput.trim().length === 0}
            onPress={handleRestore}
          />
        </GlassCard>

        {/* Recent Match History */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Recent Matches</Text>
          {save.history.length === 0 ? (
            <Text style={[styles.helper, { color: theme.textSecondary }]}>
              No matches recorded yet. Play your first match to build your history!
            </Text>
          ) : (
            save.history.slice(0, 10).map((m) => (
              <View
                key={m.id}
                style={[styles.historyRow, { borderBottomColor: theme.glassBorder }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.historyTitle, { color: theme.textPrimary }]}>
                    {m.mode === 'infinite' ? 'Infinite' : 'Classic'} {m.size}×{m.size} ·{' '}
                    {m.opponent === 'ai' ? `AI (${m.difficulty})` : m.opponent === 'local' ? 'Local 2P' : 'Online'}
                  </Text>
                  <Text style={[styles.historySub, { color: theme.textMuted }]}>
                    {m.moveCount} moves · +{m.xpEarned} XP
                  </Text>
                </View>
                <Text
                  style={[
                    styles.outcomeTag,
                    {
                      color:
                        m.outcome === 'win'
                          ? theme.success
                          : m.outcome === 'draw'
                            ? theme.fadeWarning
                            : theme.danger,
                    },
                  ]}
                >
                  {m.outcome.toUpperCase()}
                </Text>
              </View>
            ))
          )}
        </GlassCard>
      </ScrollView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, gap: 14, maxWidth: 520, width: '100%', alignSelf: 'center' },
  identityCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  levelLine: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 10.5, letterSpacing: 1, fontVariant: ['tabular-nums'] },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
  },
  tagText: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 11.5 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  statCard: { paddingVertical: 14, paddingHorizontal: 14, alignItems: 'center', gap: 2 },
  statVal: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 22, fontVariant: ['tabular-nums'] },
  statLabel: { fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 11.5 },
  sectionTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 16 },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pickItem: { padding: 4, borderRadius: 99, borderWidth: 1.5 },
  frameRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  framePill: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
  frameText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11.5 },
  helper: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 12.5, lineHeight: 18 },
  restoreInput: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    minHeight: 62,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12.5,
    textAlignVertical: 'top',
  },
  errorText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 12 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 13 },
  historySub: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 11.5, fontVariant: ['tabular-nums'] },
  outcomeTag: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 11, letterSpacing: 0.8 },
});
