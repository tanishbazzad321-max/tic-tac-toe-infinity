import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { triggerSelection } from '@/audio/haptics';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { AnimatedMark } from '@/components/glass/AnimatedMark';
import { AvatarBadge } from '@/components/glass/AvatarBadge';
import { GlassCard } from '@/components/glass/GlassCard';
import { ProgressRing } from '@/components/glass/ProgressRing';
import { TiltCard } from '@/components/TiltCard';
import { t } from '@/config/i18n';
import { AiDifficulty, BoardSize, GameMode, OpponentType } from '@/engine/types';
import { useAppState } from '@/storage/AppStateProvider';
import { getSeededDailyChallenges } from '@/storage/challengeSeeder';
import { getLevelInfo } from '@/storage/progression';
import { useTheme } from '@/theme/ThemeProvider';
import { ThemeId } from '@/theme/tokens';
import { FirstLaunchIntro } from './FirstLaunchIntro';
import { GameSetupSheet } from './GameSetupSheet';

const CORE_THEME_TRIO: { id: ThemeId; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'light', label: 'Light', icon: 'sunny-outline' },
  { id: 'dark', label: 'Dark', icon: 'moon-outline' },
  { id: 'amoled', label: 'AMOLED', icon: 'contrast-outline' },
];

export function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme, themeId, setThemeId, reducedMotion } = useTheme();
  const { save, markIntroSeen, updateSettings } = useAppState();
  const locale = save.settings.locale;

  const [setupOpen, setSetupOpen] = useState(false);
  const [setupSeed, setSetupSeed] = useState<{
    mode: GameMode;
    size: BoardSize;
    opponent: OpponentType;
    difficulty: AiDifficulty;
  }>(save.settings.defaults);

  const levelInfo = getLevelInfo(save.xp);
  const dailyList = getSeededDailyChallenges(save.dailyBucket.periodKey);
  const dailyDone = dailyList.filter(
    (c) => (save.dailyBucket.progress[c.id] ?? 0) >= c.target
  ).length;

  const openSetup = (partial: Partial<typeof setupSeed>) => {
    setSetupSeed({ ...save.settings.defaults, ...partial });
    setSetupOpen(true);
  };

  const handleLaunch = (config: typeof setupSeed) => {
    updateSettings({ defaults: config });
    if (config.opponent === 'online') {
      router.push('/online');
      return;
    }
    router.push({
      pathname: '/game',
      params: {
        mode: config.mode,
        size: String(config.size),
        opponent: config.opponent,
        difficulty: config.difficulty,
      },
    });
  };

  return (
    <AmbientBackdrop>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 12, 24),
            paddingBottom: Math.max(insets.bottom + 24, 34),
          },
        ]}
      >
        {/* Top Bar: Wordmark + Profile Pill */}
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.duration(360)}
          style={styles.topBar}
        >
          <View>
            <Text style={[styles.brandTop, { color: theme.textSecondary }]}>
              {t(locale, 'appTitle')}
            </Text>
            <View style={styles.brandRow}>
              <Text style={[styles.brandMain, { color: theme.textPrimary }]}>
                {t(locale, 'appSubtitle')}
              </Text>
              <Ionicons
                name="infinite"
                size={24}
                color={theme.accentPrimary}
                style={{ marginLeft: 4 }}
              />
            </View>
          </View>

          <View style={styles.topActions}>
            <Pressable
              testID="home-settings-btn"
              accessibilityRole="button"
              accessibilityLabel="Settings"
              onPress={() => router.push('/settings')}
              style={[
                styles.iconCircle,
                {
                  backgroundColor: theme.glassSurface,
                  borderColor: theme.glassBorder,
                },
              ]}
            >
              <Ionicons name="settings-outline" size={19} color={theme.textPrimary} />
            </Pressable>

            <Pressable
              testID="home-profile-pill"
              accessibilityRole="button"
              accessibilityLabel={`Profile: ${save.profile.nickname}, Level ${levelInfo.level}`}
              onPress={() => router.push('/profile')}
              style={[
                styles.profilePill,
                {
                  backgroundColor: theme.glassSurface,
                  borderColor: theme.glassBorder,
                },
              ]}
            >
              <AvatarBadge
                avatarId={save.profile.avatarId}
                frameId={save.profile.frameId}
                size={30}
              />
              <View>
                <Text
                  style={[styles.profileName, { color: theme.textPrimary }]}
                  numberOfLines={1}
                >
                  {save.profile.nickname}
                </Text>
                <Text style={[styles.profileLvl, { color: theme.accentPrimary }]}>
                  LV {levelInfo.level}
                </Text>
              </View>
            </Pressable>
          </View>
        </Animated.View>

        {/* Mandatory Theme Trio Instant Switcher (Light / Dark / Dark AMOLED) */}
        <Animated.View entering={reducedMotion ? undefined : FadeInDown.delay(50).duration(360)}>
          <View
            style={[
              styles.themeBar,
              {
                backgroundColor: theme.glassSurface,
                borderColor: theme.glassBorder,
              },
            ]}
          >
            {CORE_THEME_TRIO.map((item) => {
              const active = themeId === item.id;
              return (
                <Pressable
                  key={item.id}
                  testID={`quick-theme-${item.id}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Switch to ${item.label} theme`}
                  onPress={() => {
                    triggerSelection();
                    setThemeId(item.id);
                  }}
                  style={[
                    styles.themeBtn,
                    active && {
                      backgroundColor: theme.accentPrimary,
                    },
                  ]}
                >
                  <Ionicons
                    name={item.icon}
                    size={14}
                    color={active ? theme.accentPrimaryText : theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.themeBtnText,
                      { color: active ? theme.accentPrimaryText : theme.textSecondary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More themes"
              onPress={() => router.push('/cosmetics')}
              style={styles.moreThemesBtn}
            >
              <Ionicons name="color-palette-outline" size={16} color={theme.accentPrimary} />
            </Pressable>
          </View>
        </Animated.View>

        {/* XP & Daily Challenge Strip */}
        <Animated.View entering={reducedMotion ? undefined : FadeInDown.delay(90).duration(380)}>
          <Pressable
            onPress={() => router.push('/challenges')}
            accessibilityRole="button"
            accessibilityLabel="View XP and daily challenges"
          >
            <GlassCard radius={22} contentStyle={styles.xpStrip}>
              <ProgressRing progress={levelInfo.progress} size={46} strokeWidth={5}>
                <Text style={[styles.xpLvlText, { color: theme.textPrimary }]}>
                  {levelInfo.level}
                </Text>
              </ProgressRing>
              <View style={{ flex: 1 }}>
                <View style={styles.xpHeaderRow}>
                  <Text style={[styles.xpTitle, { color: theme.textPrimary }]}>
                    {save.xp.toLocaleString()} XP
                  </Text>
                  <Text style={[styles.xpSub, { color: theme.textSecondary }]}>
                    {dailyDone}/{dailyList.length} Daily
                  </Text>
                </View>
                <View
                  style={[
                    styles.xpTrack,
                    {
                      backgroundColor: theme.isDark
                        ? 'rgba(255,255,255,0.10)'
                        : 'rgba(15,23,42,0.08)',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.xpFill,
                      {
                        width: `${Math.max(6, Math.round(levelInfo.progress * 100))}%`,
                        backgroundColor: theme.accentPrimary,
                      },
                    ]}
                  />
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
            </GlassCard>
          </Pressable>
        </Animated.View>

        {/* Hero Mode Cards */}
        <View style={styles.heroStack}>
          {/* Featured: Infinite — Fade Last Leap */}
          <Animated.View entering={reducedMotion ? undefined : FadeInDown.delay(130).duration(400)}>
            <TiltCard
              testID="hero-infinite-card"
              accessibilityLabel="Play Infinite Fade Last Leap Mode"
              onPress={() =>
                openSetup({
                  mode: 'infinite',
                  size: save.settings.defaults.size,
                  opponent: save.settings.defaults.opponent,
                })
              }
            >
              <GlassCard
                elevated
                radius={28}
                borderColor={theme.accentX}
                glowColor={theme.accentX}
                contentStyle={styles.heroFeatured}
              >
                <View style={styles.heroTextCol}>
                  <View style={[styles.badgePill, { backgroundColor: theme.accentXSoft }]}>
                    <Ionicons name="sparkles" size={11} color={theme.accentX} />
                    <Text style={[styles.badgeText, { color: theme.accentX }]}>
                      FADE LAST LEAP
                    </Text>
                  </View>
                  <Text style={[styles.heroTitle, { color: theme.textPrimary }]}>
                    {t(locale, 'infiniteTitle')}
                  </Text>
                  <Text style={[styles.heroDesc, { color: theme.textSecondary }]}>
                    {t(locale, 'infiniteDesc')}
                  </Text>
                  <View style={styles.heroMetaRow}>
                    <Text style={[styles.sizeChip, { color: theme.textSecondary, borderColor: theme.glassBorder }]}>
                      3×3
                    </Text>
                    <Text style={[styles.sizeChip, { color: theme.textSecondary, borderColor: theme.glassBorder }]}>
                      5×5
                    </Text>
                    <Text style={[styles.sizeChip, { color: theme.textSecondary, borderColor: theme.glassBorder }]}>
                      7×7
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.heroVisualBox,
                    {
                      backgroundColor: theme.glassTile,
                      borderColor: theme.glassBorder,
                    },
                  ]}
                >
                  <View style={styles.heroMiniMarks}>
                    <AnimatedMark player="X" size={34} color={theme.accentX} styleVariant={save.equipped.markStyle} staticPreview />
                    <View style={{ opacity: 0.35 }}>
                      <AnimatedMark player="O" size={28} color={theme.accentO} styleVariant={save.equipped.markStyle} staticPreview isFading />
                    </View>
                  </View>
                </View>
              </GlassCard>
            </TiltCard>
          </Animated.View>

          {/* Row: Classic + Player vs AI */}
          <View style={styles.heroPair}>
            <Animated.View
              style={{ flex: 1 }}
              entering={reducedMotion ? undefined : FadeInDown.delay(170).duration(400)}
            >
              <TiltCard
                testID="hero-classic-card"
                accessibilityLabel="Play Classic 3 by 3 Mode"
                onPress={() => openSetup({ mode: 'classic', size: 3 })}
              >
                <GlassCard radius={24} contentStyle={styles.heroHalf}>
                  <View style={[styles.halfIconBox, { backgroundColor: theme.accentOSoft }]}>
                    <Ionicons name="grid" size={20} color={theme.accentO} />
                  </View>
                  <Text style={[styles.halfTitle, { color: theme.textPrimary }]}>
                    {t(locale, 'classicTitle')}
                  </Text>
                  <Text style={[styles.halfDesc, { color: theme.textSecondary }]}>
                    {t(locale, 'classicDesc')}
                  </Text>
                </GlassCard>
              </TiltCard>
            </Animated.View>

            <Animated.View
              style={{ flex: 1 }}
              entering={reducedMotion ? undefined : FadeInDown.delay(210).duration(400)}
            >
              <TiltCard
                testID="hero-ai-card"
                accessibilityLabel="Play against Unbeatable AI"
                onPress={() => openSetup({ opponent: 'ai', difficulty: 'hard' })}
              >
                <GlassCard radius={24} contentStyle={styles.heroHalf}>
                  <View style={styles.halfTopRow}>
                    <View style={[styles.halfIconBox, { backgroundColor: theme.accentXSoft }]}>
                      <Ionicons name="hardware-chip" size={20} color={theme.accentX} />
                    </View>
                    <View style={[styles.unbeatableChip, { backgroundColor: theme.fadeWarningBg }]}>
                      <Text style={[styles.unbeatableText, { color: theme.fadeWarning }]}>
                        PRO AI
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.halfTitle, { color: theme.textPrimary }]}>
                    {t(locale, 'aiTitle')}
                  </Text>
                  <Text style={[styles.halfDesc, { color: theme.textSecondary }]}>
                    {t(locale, 'aiDesc')}
                  </Text>
                </GlassCard>
              </TiltCard>
            </Animated.View>
          </View>
        </View>

        {/* Quick-Access Glass Grid */}
        <Animated.View
          entering={reducedMotion ? undefined : FadeInDown.delay(250).duration(400)}
          style={styles.quickGrid}
        >
          {[
            {
              label: t(locale, 'onlineRooms'),
              icon: 'globe-outline' as const,
              route: '/online' as const,
              tint: theme.accentX,
            },
            {
              label: t(locale, 'challenges'),
              icon: 'calendar-outline' as const,
              route: '/challenges' as const,
              tint: theme.fadeWarning,
            },
            {
              label: t(locale, 'achievements'),
              icon: 'trophy-outline' as const,
              route: '/challenges' as const,
              tint: theme.success,
            },
            {
              label: t(locale, 'cosmetics'),
              icon: 'sparkles-outline' as const,
              route: '/cosmetics' as const,
              tint: theme.accentO,
            },
          ].map((tile) => (
            <Pressable
              key={tile.label}
              accessibilityRole="button"
              accessibilityLabel={tile.label}
              onPress={() => router.push(tile.route)}
              style={{ width: '48%' }}
            >
              <GlassCard radius={20} contentStyle={styles.quickTile}>
                <View style={[styles.quickIconWrap, { backgroundColor: `${tile.tint}22` }]}>
                  <Ionicons name={tile.icon} size={20} color={tile.tint} />
                </View>
                <Text style={[styles.quickLabel, { color: theme.textPrimary }]} numberOfLines={1}>
                  {tile.label}
                </Text>
              </GlassCard>
            </Pressable>
          ))}
        </Animated.View>

        <Text style={[styles.footerTag, { color: theme.textMuted }]}>
          {t(locale, 'freeForever')}
        </Text>
      </ScrollView>

      <GameSetupSheet
        visible={setupOpen}
        onClose={() => setSetupOpen(false)}
        initialMode={setupSeed.mode}
        initialSize={setupSeed.size}
        initialOpponent={setupSeed.opponent}
        initialDifficulty={setupSeed.difficulty}
        onLaunch={handleLaunch}
      />

      <FirstLaunchIntro visible={!save.hasSeenIntro} onDone={markIntroSeen} />
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 18,
    gap: 14,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  brandTop: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 10.5,
    letterSpacing: 2.2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMain: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 23,
    letterSpacing: -0.5,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 5,
    paddingRight: 12,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
  },
  profileName: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 12,
    maxWidth: 74,
  },
  profileLvl: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 9.5,
    letterSpacing: 0.6,
    fontVariant: ['tabular-nums'],
  },
  themeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    borderRadius: 12,
  },
  themeBtnText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 12,
  },
  moreThemesBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  xpLvlText: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  xpHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  xpTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  xpSub: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  xpTrack: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 99,
  },
  heroStack: {
    gap: 12,
  },
  heroFeatured: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 20,
  },
  heroTextCol: {
    flex: 1,
    gap: 6,
  },
  badgePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  badgeText: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 9.5,
    letterSpacing: 0.9,
  },
  heroTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 27,
    letterSpacing: -0.6,
  },
  heroDesc: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13,
    lineHeight: 18,
  },
  heroMetaRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  sizeChip: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 10.5,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
    fontVariant: ['tabular-nums'],
  },
  heroVisualBox: {
    width: 92,
    height: 106,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMiniMarks: {
    alignItems: 'center',
    gap: 4,
  },
  heroPair: {
    flexDirection: 'row',
    gap: 12,
  },
  heroHalf: {
    padding: 16,
    gap: 8,
    minHeight: 138,
  },
  halfTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  halfIconBox: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unbeatableChip: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  unbeatableText: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 9,
    letterSpacing: 0.6,
  },
  halfTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 18,
    letterSpacing: -0.3,
  },
  halfDesc: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 17,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  quickTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  quickIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 13.5,
    flex: 1,
  },
  footerTag: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 11.5,
    textAlign: 'center',
    marginTop: 6,
    letterSpacing: 0.3,
  },
});
