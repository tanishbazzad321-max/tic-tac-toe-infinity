import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { triggerSelection, triggerSuccess } from '@/audio/haptics';
import { soundManager } from '@/audio/soundManager';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { AnimatedMark } from '@/components/glass/AnimatedMark';
import { AvatarBadge } from '@/components/glass/AvatarBadge';
import { CoinPill } from '@/components/glass/CoinPill';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  AVATAR_COSMETICS,
  BOARD_COSMETICS,
  BoardStyleId,
  CosmeticItem,
  FRAME_COSMETICS,
  MARK_COSMETICS,
  RarityTier,
  SOUND_COSMETICS,
  SoundPackId,
  THEME_COSMETICS,
  WIN_EFFECT_COSMETICS,
} from '@/config/cosmetics';
import { useAppState } from '@/storage/AppStateProvider';
import { getLevelInfo, isCosmeticUnlocked } from '@/storage/progression';
import { useTheme } from '@/theme/ThemeProvider';
import { THEMES } from '@/theme/themes';
import { ThemeId } from '@/theme/tokens';

/* eslint-disable @typescript-eslint/no-require-imports */
const THEME_ART: Record<ThemeId, ImageSourcePropType> = {
  light: require('../../../assets/images/vault/theme_light.jpg'),
  dark: require('../../../assets/images/vault/theme_dark.jpg'),
  amoled: require('../../../assets/images/vault/theme_amoled.jpg'),
  ocean: require('../../../assets/images/vault/theme_ocean.jpg'),
  sunset: require('../../../assets/images/vault/theme_sunset.jpg'),
  emerald: require('../../../assets/images/vault/theme_emerald.jpg'),
};
/* eslint-enable @typescript-eslint/no-require-imports */

type VaultTab = 'themes' | 'boards' | 'marks' | 'avatars' | 'frames' | 'sounds' | 'effects';

const TABS: { id: VaultTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'themes', label: 'Themes', icon: 'color-palette-outline' },
  { id: 'boards', label: 'Boards', icon: 'grid-outline' },
  { id: 'marks', label: 'Marks', icon: 'close-circle-outline' },
  { id: 'avatars', label: 'Avatars', icon: 'person-circle-outline' },
  { id: 'frames', label: 'Frames', icon: 'ellipse-outline' },
  { id: 'sounds', label: 'Sounds', icon: 'musical-notes-outline' },
  { id: 'effects', label: 'FX', icon: 'sparkles-outline' },
];

const RARITY_COLORS: Record<RarityTier, string> = {
  standard: '#64748B',
  rare: '#38BDF8',
  epic: '#A78BFA',
  legendary: '#F59E0B',
};

function MiniBoardPreview({ styleId }: { styleId: BoardStyleId }) {
  const { theme } = useTheme();
  return (
    <View style={[styles.miniBoard, { backgroundColor: styleId === 'minimal' ? 'transparent' : theme.glassTile, borderColor: styleId === 'prism' ? theme.glassHighlight : theme.glassBorder, borderWidth: styleId === 'beveled' ? 2 : 1 }]}>
      {(['X', null, 'O', null, 'X', null, 'O', null, 'X'] as const).map((v, i) => (
        <View
          key={i}
          style={[
            styles.miniCell,
            {
              backgroundColor: styleId === 'minimal' ? 'transparent' : theme.glassSurface,
              borderColor: styleId === 'prism' ? theme.glassHighlight : theme.glassBorder,
              borderWidth: styleId === 'beveled' ? 1.5 : 1,
            },
          ]}
        >
          {v ? <AnimatedMark player={v} size={18} color={v === 'X' ? theme.accentX : theme.accentO} staticPreview /> : null}
        </View>
      ))}
    </View>
  );
}

/**
 * Boutique Showroom Vault — completely distinct visual gallery from gameplay.
 * Features a live macro Hero Inspection Stage with real studio theme photography,
 * rarity tiers, and free unlock paths via Achievements OR earned Infinity Coins.
 */
export function CosmeticsScreen() {
  const insets = useSafeAreaInsets();
  const { theme, themeId, setThemeId } = useTheme();
  const { save, updateEquipped, updateProfile, buyCosmetic, pushToast } = useAppState();
  const [tab, setTab] = useState<VaultTab>('themes');
  const [previewTheme, setPreviewTheme] = useState<ThemeId>(themeId);

  const levelInfo = getLevelInfo(save.xp);

  const handleEquipOrBuy = (item: CosmeticItem, onEquip: () => void) => {
    const unlocked = isCosmeticUnlocked(item, save);
    if (unlocked) {
      triggerSelection();
      onEquip();
      pushToast({ title: `Equipped ${item.name}`, tone: 'success' });
      return;
    }
    const res = buyCosmetic(item);
    if (res.ok) {
      triggerSuccess();
      onEquip();
    } else {
      pushToast({ title: 'Locked Item', subtitle: res.error, tone: 'warning' });
    }
  };

  const playSoundDemo = (packId: SoundPackId, fx: 'place_x' | 'place_o' | 'fade' | 'win') => {
    soundManager.setPack(packId);
    soundManager.play(fx);
  };

  const activeThemeObj = THEMES[previewTheme] ?? theme;
  const activeBoard = BOARD_COSMETICS.find((b) => b.id === save.equipped.boardStyle)!;
  const activeMark = MARK_COSMETICS.find((m) => m.id === save.equipped.markStyle)!;

  return (
    <AmbientBackdrop>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 10, 20),
            paddingBottom: Math.max(insets.bottom + 26, 36),
          },
        ]}
      >
        <ScreenHeader
          title="The Vault"
          subtitle="Showroom · Coins & Badges"
          right={<CoinPill coins={save.coins} />}
        />

        {/* Pinned Showroom Hero Stage — clearly displays what the player selected */}
        <GlassCard elevated radius={26} noPadding style={styles.stageCard}>
          {tab === 'themes' ? (
            <View style={styles.themeStage}>
              <Image source={THEME_ART[previewTheme]} style={styles.stageHeroImg} resizeMode="cover" />
              <View style={[styles.stageOverlayBar, { backgroundColor: activeThemeObj.isDark ? 'rgba(9, 12, 18, 0.86)' : 'rgba(255, 255, 255, 0.90)' }]}>
                <View style={{ flex: 1 }}>
                  <View style={styles.stageTitleRow}>
                    <Text style={[styles.stageTitle, { color: activeThemeObj.textPrimary }]}>
                      {activeThemeObj.name}
                    </Text>
                    <View style={[styles.dotRow]}>
                      {activeThemeObj.swatches.map((sw, idx) => (
                        <View key={idx} style={[styles.swatchDot, { backgroundColor: sw, borderColor: 'rgba(148,163,184,0.5)' }]} />
                      ))}
                    </View>
                  </View>
                  <Text style={[styles.stageSub, { color: activeThemeObj.textSecondary }]}>
                    {activeThemeObj.tagline}
                  </Text>
                </View>
                <GlassButton
                  label={themeId === previewTheme ? 'Active' : 'Apply'}
                  compact
                  variant={themeId === previewTheme ? 'glass' : 'primary'}
                  onPress={() => {
                    triggerSelection();
                    setThemeId(previewTheme);
                    pushToast({ title: `Theme: ${activeThemeObj.name}`, tone: 'success' });
                  }}
                />
              </View>
            </View>
          ) : tab === 'boards' ? (
            <View style={styles.liveStage}>
              <MiniBoardPreview styleId={save.equipped.boardStyle} />
              <View style={styles.liveMeta}>
                <Text style={[styles.stageEyebrow, { color: theme.accentPrimary }]}>EQUIPPED BOARD</Text>
                <Text style={[styles.stageTitle, { color: theme.textPrimary }]}>{activeBoard.name}</Text>
                <Text style={[styles.stageSub, { color: theme.textSecondary }]}>{activeBoard.description}</Text>
              </View>
            </View>
          ) : tab === 'marks' ? (
            <View style={styles.liveStage}>
              <View style={[styles.markPedestal, { backgroundColor: theme.glassTile, borderColor: theme.glassBorder }]}>
                <AnimatedMark player="X" size={50} color={theme.accentX} styleVariant={save.equipped.markStyle} staticPreview />
                <AnimatedMark player="O" size={50} color={theme.accentO} styleVariant={save.equipped.markStyle} staticPreview />
              </View>
              <View style={styles.liveMeta}>
                <Text style={[styles.stageEyebrow, { color: theme.accentPrimary }]}>EQUIPPED MARKS</Text>
                <Text style={[styles.stageTitle, { color: theme.textPrimary }]}>{activeMark.name}</Text>
                <Text style={[styles.stageSub, { color: theme.textSecondary }]}>{activeMark.description}</Text>
              </View>
            </View>
          ) : tab === 'avatars' || tab === 'frames' ? (
            <View style={styles.liveStage}>
              <AvatarBadge avatarId={save.profile.avatarId} frameId={save.profile.frameId} size={74} />
              <View style={styles.liveMeta}>
                <Text style={[styles.stageEyebrow, { color: theme.accentPrimary }]}>IDENTITY PREVIEW</Text>
                <Text style={[styles.stageTitle, { color: theme.textPrimary }]}>{save.profile.nickname}</Text>
                <Text style={[styles.stageSub, { color: theme.textSecondary }]}>
                  Level {levelInfo.level} · {save.profile.playerTag}
                </Text>
              </View>
            </View>
          ) : tab === 'sounds' ? (
            <View style={[styles.liveStage, { flexDirection: 'column', alignItems: 'stretch', gap: 12 }]}>
              <View>
                <Text style={[styles.stageEyebrow, { color: theme.accentPrimary }]}>LIVE SOUNDBOARD</Text>
                <Text style={[styles.stageTitle, { color: theme.textPrimary }]}>
                  {SOUND_COSMETICS.find((s) => s.id === save.equipped.soundPack)?.name}
                </Text>
              </View>
              <View style={styles.soundBtns}>
                {(['place_x', 'place_o', 'fade', 'win'] as const).map((fx) => (
                  <Pressable
                    key={fx}
                    onPress={() => playSoundDemo(save.equipped.soundPack, fx)}
                    style={[styles.soundChip, { backgroundColor: theme.glassTile, borderColor: theme.glassBorder }]}
                  >
                    <Ionicons name="volume-high-outline" size={14} color={theme.accentPrimary} />
                    <Text style={[styles.soundChipText, { color: theme.textPrimary }]}>
                      {fx === 'place_x' ? 'X' : fx === 'place_o' ? 'O' : fx === 'fade' ? 'Fade' : 'Win'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.liveStage}>
              <View style={[styles.markPedestal, { backgroundColor: theme.glassTile, borderColor: theme.coinColor }]}>
                <Ionicons name="sparkles" size={40} color={theme.coinColor} />
              </View>
              <View style={styles.liveMeta}>
                <Text style={[styles.stageEyebrow, { color: theme.coinColor }]}>WIN CELEBRATION</Text>
                <Text style={[styles.stageTitle, { color: theme.textPrimary }]}>
                  {WIN_EFFECT_COSMETICS.find((w) => w.id === save.equipped.winEffect)?.name}
                </Text>
                <Text style={[styles.stageSub, { color: theme.textSecondary }]}>
                  {WIN_EFFECT_COSMETICS.find((w) => w.id === save.equipped.winEffect)?.description}
                </Text>
              </View>
            </View>
          )}
        </GlassCard>

        {/* Showroom Category Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  triggerSelection();
                  setTab(t.id);
                }}
                style={[
                  styles.tabPill,
                  {
                    backgroundColor: active ? theme.accentPrimary : theme.glassSurface,
                    borderColor: active ? 'rgba(255,255,255,0.28)' : theme.glassBorder,
                  },
                ]}
              >
                <Ionicons name={t.icon} size={14} color={active ? theme.accentPrimaryText : theme.textSecondary} />
                <Text style={[styles.tabLabel, { color: active ? theme.accentPrimaryText : theme.textSecondary }]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Gallery Grid */}
        {tab === 'themes' ? (
          <View style={styles.grid}>
            {THEME_COSMETICS.map((item) => {
              const selected = themeId === item.id;
              const inspected = previewTheme === item.id;
              return (
                <Pressable
                  key={item.id}
                  style={{ width: '48.2%' }}
                  onPress={() => {
                    triggerSelection();
                    setPreviewTheme(item.id);
                    setThemeId(item.id);
                  }}
                >
                  <GlassCard
                    radius={20}
                    noPadding
                    borderColor={selected || inspected ? theme.accentPrimary : theme.glassBorder}
                    style={{ overflow: 'hidden' }}
                  >
                    <View style={styles.thumbWrap}>
                      <Image source={THEME_ART[item.id]} style={styles.themeThumb} resizeMode="cover" />
                      {selected ? (
                        <View style={[styles.activeBadge, { backgroundColor: theme.accentPrimary }]}>
                          <Text style={[styles.activeBadgeText, { color: theme.accentPrimaryText }]}>ACTIVE</Text>
                        </View>
                      ) : null}
                      <View style={[styles.rarityDot, { backgroundColor: RARITY_COLORS[item.rarity] }]} />
                    </View>
                    <View style={styles.gridCardBody}>
                      <Text style={[styles.gridTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={[styles.gridSub, { color: theme.textSecondary }]} numberOfLines={1}>
                        {item.rarity.toUpperCase()} · FREE
                      </Text>
                    </View>
                  </GlassCard>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.grid}>
            {(tab === 'boards'
              ? BOARD_COSMETICS
              : tab === 'marks'
                ? MARK_COSMETICS
                : tab === 'avatars'
                  ? AVATAR_COSMETICS
                  : tab === 'frames'
                    ? FRAME_COSMETICS
                    : tab === 'sounds'
                      ? SOUND_COSMETICS
                      : WIN_EFFECT_COSMETICS
            ).map((item) => {
              const unlocked = isCosmeticUnlocked(item, save);
              const isEquipped =
                (tab === 'boards' && save.equipped.boardStyle === item.id) ||
                (tab === 'marks' && save.equipped.markStyle === item.id) ||
                (tab === 'avatars' && save.profile.avatarId === item.id) ||
                (tab === 'frames' && save.profile.frameId === item.id) ||
                (tab === 'sounds' && save.equipped.soundPack === item.id) ||
                (tab === 'effects' && save.equipped.winEffect === item.id);
              const rarityColor = RARITY_COLORS[item.rarity];

              return (
                <Pressable
                  key={item.id}
                  style={{ width: '48.2%' }}
                  onPress={() =>
                    handleEquipOrBuy(item, () => {
                      if (tab === 'boards') updateEquipped({ boardStyle: item.id as BoardStyleId });
                      else if (tab === 'marks') updateEquipped({ markStyle: item.id as never });
                      else if (tab === 'avatars') updateProfile({ avatarId: item.id as never });
                      else if (tab === 'frames') updateProfile({ frameId: item.id as never });
                      else if (tab === 'sounds') {
                        updateEquipped({ soundPack: item.id as SoundPackId });
                        playSoundDemo(item.id as SoundPackId, 'place_x');
                      } else updateEquipped({ winEffect: item.id as never });
                    })
                  }
                >
                  <GlassCard
                    radius={20}
                    borderColor={isEquipped ? theme.accentPrimary : theme.glassBorder}
                    contentStyle={styles.vaultItemCard}
                  >
                    <View style={styles.itemTopRow}>
                      <Text style={[styles.rarityTag, { color: rarityColor }]}>
                        {item.rarity.toUpperCase()}
                      </Text>
                      {isEquipped ? (
                        <Ionicons name="checkmark-circle" size={18} color={theme.accentPrimary} />
                      ) : !unlocked ? (
                        <Ionicons name="lock-closed" size={15} color={theme.textMuted} />
                      ) : null}
                    </View>

                    <View style={styles.itemPreviewBox}>
                      {tab === 'boards' ? (
                        <MiniBoardPreview styleId={item.id as BoardStyleId} />
                      ) : tab === 'marks' ? (
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                          <AnimatedMark player="X" size={32} color={theme.accentX} styleVariant={item.id as never} staticPreview />
                          <AnimatedMark player="O" size={32} color={theme.accentO} styleVariant={item.id as never} staticPreview />
                        </View>
                      ) : tab === 'avatars' ? (
                        <AvatarBadge avatarId={item.id as never} frameId={save.profile.frameId} size={56} />
                      ) : tab === 'frames' ? (
                        <AvatarBadge avatarId={save.profile.avatarId} frameId={item.id as never} size={56} />
                      ) : tab === 'sounds' ? (
                        <View style={[styles.roundPreview, { backgroundColor: theme.accentXSoft }]}>
                          <Ionicons name="musical-notes" size={26} color={theme.accentX} />
                        </View>
                      ) : (
                        <View style={[styles.roundPreview, { backgroundColor: theme.coinSoft }]}>
                          <Ionicons name="sparkles" size={26} color={theme.coinColor} />
                        </View>
                      )}
                    </View>

                    <Text style={[styles.gridTitle, { color: theme.textPrimary }]} numberOfLines={1}>
                      {item.name}
                    </Text>

                    {isEquipped ? (
                      <Text style={[styles.statusChip, { color: theme.accentPrimary }]}>EQUIPPED</Text>
                    ) : unlocked ? (
                      <Text style={[styles.statusChip, { color: theme.success }]}>TAP TO EQUIP</Text>
                    ) : item.coinPrice ? (
                      <View style={[styles.buyPill, { backgroundColor: theme.coinSoft, borderColor: `${theme.coinColor}55` }]}>
                        <Ionicons name="ellipse" size={9} color={theme.coinColor} />
                        <Text style={[styles.buyText, { color: theme.coinColor }]}>{item.coinPrice}</Text>
                      </View>
                    ) : (
                      <Text style={[styles.gridSub, { color: theme.textMuted }]} numberOfLines={1}>
                        {item.unlockRule}
                      </Text>
                    )}
                  </GlassCard>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, gap: 14, maxWidth: 540, width: '100%', alignSelf: 'center' },
  stageCard: { overflow: 'hidden' },
  themeStage: { position: 'relative', height: 226 },
  stageHeroImg: { width: '100%', height: '100%' },
  stageOverlayBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  stageTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stageEyebrow: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 10, letterSpacing: 1.2 },
  stageTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 18, letterSpacing: -0.3 },
  stageSub: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 12, marginTop: 1 },
  dotRow: { flexDirection: 'row', gap: 4 },
  swatchDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1 },
  liveStage: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, minHeight: 132 },
  liveMeta: { flex: 1, gap: 3 },
  markPedestal: {
    width: 126,
    height: 92,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  miniBoard: {
    width: 84,
    height: 84,
    borderRadius: 14,
    padding: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    alignContent: 'center',
    justifyContent: 'center',
  },
  miniCell: { width: 22, height: 22, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  soundBtns: { flexDirection: 'row', gap: 8 },
  soundChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  soundChipText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 12 },
  tabs: { gap: 8, paddingVertical: 2 },
  tabPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 99, borderWidth: 1 },
  tabLabel: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 12.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 11 },
  thumbWrap: { position: 'relative', height: 108, width: '100%' },
  themeThumb: { width: '100%', height: '100%' },
  activeBadge: { position: 'absolute', top: 8, left: 8, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7 },
  activeBadgeText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 9, letterSpacing: 0.7 },
  rarityDot: { position: 'absolute', top: 9, right: 9, width: 9, height: 9, borderRadius: 5 },
  gridCardBody: { paddingHorizontal: 12, paddingVertical: 10, gap: 2 },
  gridTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 13.5 },
  gridSub: { fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 10.5 },
  vaultItemCard: { padding: 12, gap: 8, alignItems: 'center', minHeight: 162, justifyContent: 'space-between' },
  itemTopRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rarityTag: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 9, letterSpacing: 0.8 },
  itemPreviewBox: { height: 74, alignItems: 'center', justifyContent: 'center' },
  roundPreview: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  statusChip: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 10, letterSpacing: 0.6 },
  buyPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, borderWidth: 1 },
  buyText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 11.5, fontVariant: ['tabular-nums'] },
});
