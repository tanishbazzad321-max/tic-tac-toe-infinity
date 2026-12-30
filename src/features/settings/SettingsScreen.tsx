import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { triggerSelection } from '@/audio/haptics';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { GlassSheet } from '@/components/glass/GlassSheet';
import { ScreenHeader } from '@/components/ScreenHeader';
import { LOCALES } from '@/config/i18n';
import { useAppState } from '@/storage/AppStateProvider';
import { AnimationIntensity, useTheme } from '@/theme/ThemeProvider';
import { THEME_LIST } from '@/theme/themes';

export function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const {
    theme,
    themeId,
    setThemeId,
    reducedMotion,
    setReducedMotionOverride,
    animationIntensity,
    setAnimationIntensity,
    tiltEnabled,
    setTiltEnabled,
  } = useTheme();
  const { save, updateSettings, exportCode, resetAllData, pushToast } = useAppState();
  const [confirmReset, setConfirmReset] = useState(false);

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
        <ScreenHeader title="Settings" subtitle="Appearance, Audio, Accessibility & Data" />

        {/* Curated Theme Switcher */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Glass Theme</Text>
          <View style={styles.themeGrid}>
            {THEME_LIST.map((tok) => {
              const active = themeId === tok.id;
              return (
                <Pressable
                  key={tok.id}
                  onPress={() => {
                    triggerSelection();
                    setThemeId(tok.id);
                  }}
                  style={[
                    styles.themeTile,
                    {
                      backgroundColor: tok.swatches[0],
                      borderColor: active ? tok.accentPrimary : 'rgba(148,163,184,0.35)',
                      borderWidth: active ? 2 : 1,
                    },
                  ]}
                >
                  <View style={styles.swatchDots}>
                    <View style={[styles.dot, { backgroundColor: tok.swatches[1] }]} />
                    <View style={[styles.dot, { backgroundColor: tok.swatches[2] }]} />
                  </View>
                  <Text
                    style={[
                      styles.themeName,
                      { color: tok.isDark ? '#FFFFFF' : '#0F172A' },
                    ]}
                    numberOfLines={1}
                  >
                    {tok.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Audio & Haptics */}
        <GlassCard radius={22} contentStyle={{ gap: 14 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Audio & Tactile</Text>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>Sound Effects</Text>
              <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                Active pack: {save.equipped.soundPack.toUpperCase()}
              </Text>
            </View>
            <Switch
              value={save.settings.soundEnabled}
              onValueChange={(v) => updateSettings({ soundEnabled: v })}
              trackColor={{ true: theme.accentPrimary, false: theme.glassBorder }}
            />
          </View>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>Haptic Feedback</Text>
              <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                Crisp tap & victory vibrations
              </Text>
            </View>
            <Switch
              value={save.settings.hapticsEnabled}
              onValueChange={(v) => updateSettings({ hapticsEnabled: v })}
              trackColor={{ true: theme.accentPrimary, false: theme.glassBorder }}
            />
          </View>
        </GlassCard>

        {/* Motion & Accessibility */}
        <GlassCard radius={22} contentStyle={{ gap: 14 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Motion & Accessibility</Text>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>3D Card Tilt</Text>
              <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                Subtle perspective tilt on Hero cards
              </Text>
            </View>
            <Switch
              value={tiltEnabled}
              onValueChange={setTiltEnabled}
              trackColor={{ true: theme.accentPrimary, false: theme.glassBorder }}
            />
          </View>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>Reduced Motion</Text>
              <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                Pauses ambient orbs and heavy springs
              </Text>
            </View>
            <Switch
              value={reducedMotion}
              onValueChange={(v) => setReducedMotionOverride(v)}
              trackColor={{ true: theme.accentPrimary, false: theme.glassBorder }}
            />
          </View>
          <View style={styles.intensityRow}>
            {(['full', 'subtle', 'minimal'] as AnimationIntensity[]).map((level) => {
              const active = animationIntensity === level;
              return (
                <Pressable
                  key={level}
                  onPress={() => setAnimationIntensity(level)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? theme.accentPrimary : theme.glassTile,
                      borderColor: active ? 'rgba(255,255,255,0.4)' : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: active ? theme.accentPrimaryText : theme.textPrimary }]}>
                    {level.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Language */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Language (i18n)</Text>
          <View style={styles.langRow}>
            {LOCALES.map((loc) => {
              const active = save.settings.locale === loc.code;
              return (
                <Pressable
                  key={loc.code}
                  onPress={() => updateSettings({ locale: loc.code })}
                  style={[
                    styles.langPill,
                    {
                      backgroundColor: active ? theme.accentPrimary : theme.glassTile,
                      borderColor: active ? 'rgba(255,255,255,0.4)' : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.langText, { color: active ? theme.accentPrimaryText : theme.textPrimary }]}>
                    {loc.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Data Management */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Data & Privacy</Text>
          <GlassButton
            label="Copy Backup Save Code"
            icon="copy-outline"
            fullWidth
            onPress={async () => {
              await Clipboard.setStringAsync(exportCode());
              pushToast({ title: 'Save Code Copied', tone: 'info' });
            }}
          />
          <GlassButton
            label="Reset All Local Data"
            variant="danger"
            icon="trash-outline"
            fullWidth
            onPress={() => setConfirmReset(true)}
          />
        </GlassCard>

        {/* App Info */}
        <GlassCard radius={22} contentStyle={styles.infoBox}>
          <Ionicons name="infinite" size={26} color={theme.accentPrimary} />
          <Text style={[styles.appName, { color: theme.textPrimary }]}>Tic Tac Toe Infinity</Text>
          <Text style={[styles.appMeta, { color: theme.textSecondary }]}>
            v1.1.0 · 100% Free · Zero Ads · Zero Login · Offline First
          </Text>
        </GlassCard>
      </ScrollView>

      <GlassSheet
        visible={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset All Data?"
        subtitle="This permanently clears local XP, stats, and match history."
      >
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <GlassButton label="Cancel" style={{ flex: 1 }} onPress={() => setConfirmReset(false)} />
          <GlassButton
            label="Reset"
            variant="danger"
            style={{ flex: 1 }}
            onPress={() => {
              setConfirmReset(false);
              resetAllData();
            }}
          />
        </View>
      </GlassSheet>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, gap: 14, maxWidth: 520, width: '100%', alignSelf: 'center' },
  sectionTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 16 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
  themeTile: { width: '31.5%', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center', gap: 6 },
  swatchDots: { flexDirection: 'row', gap: 4 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  themeName: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 14 },
  rowSub: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 11.5 },
  intensityRow: { flexDirection: 'row', gap: 8 },
  pill: { flex: 1, paddingVertical: 9, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  pillText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 11, letterSpacing: 0.7 },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  langText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 12.5 },
  infoBox: { alignItems: 'center', gap: 4, paddingVertical: 18 },
  appName: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 16 },
  appMeta: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 11.5, textAlign: 'center' },
});
