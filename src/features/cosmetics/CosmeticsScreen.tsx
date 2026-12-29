import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { triggerSelection } from '@/audio/haptics';
import { soundManager } from '@/audio/soundManager';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { AnimatedMark } from '@/components/glass/AnimatedMark';
import { AvatarBadge } from '@/components/glass/AvatarBadge';
import { GlassCard } from '@/components/glass/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  AVATAR_COSMETICS,
  BOARD_COSMETICS,
  FRAME_COSMETICS,
  MARK_COSMETICS,
  SOUND_COSMETICS,
  SoundPackId,
  THEME_COSMETICS,
  WIN_EFFECT_COSMETICS,
} from '@/config/cosmetics';
import { useAppState } from '@/storage/AppStateProvider';
import { isCosmeticUnlocked } from '@/storage/progression';
import { useTheme } from '@/theme/ThemeProvider';
import { THEMES } from '@/theme/themes';

type VaultTab = 'themes' | 'boards' | 'marks' | 'avatars' | 'frames' | 'sounds' | 'effects';

const TABS: { id: VaultTab; label: string }[] = [
  { id: 'themes', label: 'Themes' },
  { id: 'boards', label: 'Boards' },
  { id: 'marks', label: 'Marks' },
  { id: 'avatars', label: 'Avatars' },
  { id: 'frames', label: 'Frames' },
  { id: 'sounds', label: 'Sounds' },
  { id: 'effects', label: 'FX' },
];

export function CosmeticsScreen() {
  const insets = useSafeAreaInsets();
  const { theme, themeId, setThemeId } = useTheme();
  const { save, updateEquipped, updateProfile, pushToast } = useAppState();
  const [tab, setTab] = useState<VaultTab>('themes');

  const notifyEquipped = (name: string) => {
    triggerSelection();
    pushToast({ title: `Equipped ${name}`, tone: 'success' });
  };

  const renderSoundPreview = (packId: SoundPackId) => {
    soundManager.setPack(packId);
    soundManager.play('place_x');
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
        <ScreenHeader title="Free Vault" subtitle="100% unlockable via gameplay · Zero IAP" />

        {/* Tab Strip */}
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
                    borderColor: active ? 'rgba(255,255,255,0.4)' : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? theme.accentPrimaryText : theme.textSecondary },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          {tab === 'themes' &&
            THEME_COSMETICS.map((item) => {
              const tok = THEMES[item.id];
              const active = themeId === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    setThemeId(item.id);
                    notifyEquipped(item.name);
                  }}
                >
                  <GlassCard
                    radius={22}
                    elevated={active}
                    borderColor={active ? theme.accentPrimary : theme.glassBorder}
                    contentStyle={styles.cardRow}
                  >
                    <View style={[styles.swatchBox, { backgroundColor: tok.swatches[0], borderColor: tok.swatches[1] }]}>
                      <View style={[styles.swatchDot, { backgroundColor: tok.swatches[1] }]} />
                      <View style={[styles.swatchDot, { backgroundColor: tok.swatches[2] }]} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.name}</Text>
                      <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>{tok.tagline}</Text>
                    </View>
                    {active ? (
                      <Ionicons name="checkmark-circle" size={24} color={theme.accentPrimary} />
                    ) : (
                      <Text style={[styles.equipTag, { color: theme.accentPrimary }]}>USE</Text>
                    )}
                  </GlassCard>
                </Pressable>
              );
            })}

          {tab === 'boards' &&
            BOARD_COSMETICS.map((item) => {
              const unlocked = isCosmeticUnlocked(item, save);
              const active = save.equipped.boardStyle === item.id;
              return (
                <Pressable
                  key={item.id}
                  disabled={!unlocked}
                  onPress={() => {
                    updateEquipped({ boardStyle: item.id });
                    notifyEquipped(item.name);
                  }}
                >
                  <GlassCard
                    radius={22}
                    borderColor={active ? theme.accentPrimary : theme.glassBorder}
                    contentStyle={[styles.cardRow, !unlocked && { opacity: 0.55 }]}
                  >
                    <View
                      style={[
                        styles.boardPreview,
                        {
                          backgroundColor: item.id === 'minimal' ? 'transparent' : theme.glassTile,
                          borderColor: item.id === 'prism' ? theme.glassHighlight : theme.glassBorder,
                          borderWidth: item.id === 'beveled' ? 2 : 1,
                        },
                      ]}
                    >
                      <Ionicons name="grid-outline" size={22} color={theme.accentPrimary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.name}</Text>
                      <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                        {unlocked ? item.description : item.unlockRule}
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : unlocked ? 'ellipse-outline' : 'lock-closed-outline'}
                      size={22}
                      color={active ? theme.accentPrimary : theme.textMuted}
                    />
                  </GlassCard>
                </Pressable>
              );
            })}

          {tab === 'marks' &&
            MARK_COSMETICS.map((item) => {
              const unlocked = isCosmeticUnlocked(item, save);
              const active = save.equipped.markStyle === item.id;
              return (
                <Pressable
                  key={item.id}
                  disabled={!unlocked}
                  onPress={() => {
                    updateEquipped({ markStyle: item.id });
                    notifyEquipped(item.name);
                  }}
                >
                  <GlassCard
                    radius={22}
                    borderColor={active ? theme.accentPrimary : theme.glassBorder}
                    contentStyle={[styles.cardRow, !unlocked && { opacity: 0.55 }]}
                  >
                    <View style={styles.marksPreview}>
                      <AnimatedMark player="X" size={26} color={theme.accentX} styleVariant={item.id} staticPreview />
                      <AnimatedMark player="O" size={26} color={theme.accentO} styleVariant={item.id} staticPreview />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.name}</Text>
                      <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                        {unlocked ? item.description : item.unlockRule}
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : unlocked ? 'ellipse-outline' : 'lock-closed-outline'}
                      size={22}
                      color={active ? theme.accentPrimary : theme.textMuted}
                    />
                  </GlassCard>
                </Pressable>
              );
            })}

          {tab === 'avatars' &&
            AVATAR_COSMETICS.map((item) => {
              const unlocked = isCosmeticUnlocked(item, save);
              const active = save.profile.avatarId === item.id;
              return (
                <Pressable
                  key={item.id}
                  disabled={!unlocked}
                  onPress={() => {
                    updateProfile({ avatarId: item.id });
                    notifyEquipped(item.name);
                  }}
                >
                  <GlassCard
                    radius={22}
                    borderColor={active ? theme.accentPrimary : theme.glassBorder}
                    contentStyle={[styles.cardRow, !unlocked && { opacity: 0.55 }]}
                  >
                    <AvatarBadge avatarId={item.id} frameId={save.profile.frameId} size={46} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.name}</Text>
                      <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                        {unlocked ? item.description : item.unlockRule}
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : unlocked ? 'ellipse-outline' : 'lock-closed-outline'}
                      size={22}
                      color={active ? theme.accentPrimary : theme.textMuted}
                    />
                  </GlassCard>
                </Pressable>
              );
            })}

          {tab === 'frames' &&
            FRAME_COSMETICS.map((item) => {
              const unlocked = isCosmeticUnlocked(item, save);
              const active = save.profile.frameId === item.id;
              return (
                <Pressable
                  key={item.id}
                  disabled={!unlocked}
                  onPress={() => {
                    updateProfile({ frameId: item.id });
                    notifyEquipped(item.name);
                  }}
                >
                  <GlassCard
                    radius={22}
                    borderColor={active ? theme.accentPrimary : theme.glassBorder}
                    contentStyle={[styles.cardRow, !unlocked && { opacity: 0.55 }]}
                  >
                    <AvatarBadge avatarId={save.profile.avatarId} frameId={item.id} size={46} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.name}</Text>
                      <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                        {unlocked ? item.description : item.unlockRule}
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : unlocked ? 'ellipse-outline' : 'lock-closed-outline'}
                      size={22}
                      color={active ? theme.accentPrimary : theme.textMuted}
                    />
                  </GlassCard>
                </Pressable>
              );
            })}

          {tab === 'sounds' &&
            SOUND_COSMETICS.map((item) => {
              const unlocked = isCosmeticUnlocked(item, save);
              const active = save.equipped.soundPack === item.id;
              return (
                <Pressable
                  key={item.id}
                  disabled={!unlocked}
                  onPress={() => {
                    updateEquipped({ soundPack: item.id });
                    renderSoundPreview(item.id);
                    notifyEquipped(item.name);
                  }}
                >
                  <GlassCard
                    radius={22}
                    borderColor={active ? theme.accentPrimary : theme.glassBorder}
                    contentStyle={[styles.cardRow, !unlocked && { opacity: 0.55 }]}
                  >
                    <View style={[styles.boardPreview, { backgroundColor: theme.accentXSoft, borderColor: theme.accentX }]}>
                      <Ionicons name="musical-notes" size={20} color={theme.accentX} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.name}</Text>
                      <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                        {unlocked ? item.description : item.unlockRule}
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : unlocked ? 'play-circle-outline' : 'lock-closed-outline'}
                      size={22}
                      color={active ? theme.accentPrimary : theme.textMuted}
                    />
                  </GlassCard>
                </Pressable>
              );
            })}

          {tab === 'effects' &&
            WIN_EFFECT_COSMETICS.map((item) => {
              const unlocked = isCosmeticUnlocked(item, save);
              const active = save.equipped.winEffect === item.id;
              return (
                <Pressable
                  key={item.id}
                  disabled={!unlocked}
                  onPress={() => {
                    updateEquipped({ winEffect: item.id });
                    notifyEquipped(item.name);
                  }}
                >
                  <GlassCard
                    radius={22}
                    borderColor={active ? theme.accentPrimary : theme.glassBorder}
                    contentStyle={[styles.cardRow, !unlocked && { opacity: 0.55 }]}
                  >
                    <View style={[styles.boardPreview, { backgroundColor: theme.fadeWarningBg, borderColor: theme.fadeWarning }]}>
                      <Ionicons name="sparkles" size={20} color={theme.fadeWarning} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.name}</Text>
                      <Text style={[styles.itemDesc, { color: theme.textSecondary }]}>
                        {unlocked ? item.description : item.unlockRule}
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? 'checkmark-circle' : unlocked ? 'ellipse-outline' : 'lock-closed-outline'}
                      size={22}
                      color={active ? theme.accentPrimary : theme.textMuted}
                    />
                  </GlassCard>
                </Pressable>
              );
            })}
        </View>
      </ScrollView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, gap: 14, maxWidth: 520, width: '100%', alignSelf: 'center' },
  tabs: { gap: 8, paddingVertical: 2 },
  tabPill: { paddingHorizontal: 15, paddingVertical: 9, borderRadius: 99, borderWidth: 1 },
  tabLabel: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 13 },
  list: { gap: 10 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16 },
  swatchBox: {
    width: 56,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  swatchDot: { width: 12, height: 12, borderRadius: 6 },
  boardPreview: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marksPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    width: 58,
    justifyContent: 'center',
  },
  itemName: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 15 },
  itemDesc: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 12, marginTop: 2 },
  equipTag: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 11, letterSpacing: 0.8 },
});
