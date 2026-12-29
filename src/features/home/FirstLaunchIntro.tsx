import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { AnimatedMark } from '@/components/glass/AnimatedMark';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { useTheme } from '@/theme/ThemeProvider';

interface FirstLaunchIntroProps {
  visible: boolean;
  onDone: () => void;
}

const SLIDES = [
  {
    eyebrow: 'INTRODUCING INFINITY',
    title: 'Tic Tac Toe,\nNever Stuck in a Draw',
    body: 'Classic 3×3 is timeless — Infinite Mode reinvents it with a living board where strategy never freezes.',
    demo: 'intro' as const,
  },
  {
    eyebrow: 'FADE LAST LEAP',
    title: 'Your Oldest Mark\nDissolves Automatically',
    body: 'Keep 3 active marks on 3×3 (or 4 on 5×5 & 7×7). Place another and your oldest pulsing mark vanishes — unless you just won!',
    demo: 'fade' as const,
  },
  {
    eyebrow: '100% FREE FOREVER',
    title: 'Unbeatable AI.\nZero Ads. Offline Ready.',
    body: 'Challenge our mathematically unbeatable Minimax & deep α-β AI, switch between Light, Dark, and Dark AMOLED glass themes anytime.',
    demo: 'themes' as const,
  },
];

export function FirstLaunchIntro({ visible, onDone }: FirstLaunchIntroProps) {
  const { theme } = useTheme();
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={[styles.scrim, { backgroundColor: theme.overlayScrim }]}>
        <GlassCard elevated radius={30} style={styles.card} contentStyle={styles.content}>
          <View style={styles.topRow}>
            <Text style={[styles.eyebrow, { color: theme.accentPrimary }]}>{slide.eyebrow}</Text>
            <Pressable
              onPress={onDone}
              accessibilityRole="button"
              accessibilityLabel="Skip intro"
              hitSlop={10}
            >
              <Text style={[styles.skip, { color: theme.textSecondary }]}>Skip</Text>
            </Pressable>
          </View>

          <Animated.View key={step} entering={FadeIn.duration(240)} style={styles.visual}>
            {slide.demo === 'intro' ? (
              <View style={styles.miniGrid}>
                {(['X', 'O', null, null, 'X', 'O', null, null, 'X'] as const).map((c, i) => (
                  <View
                    key={i}
                    style={[
                      styles.miniCell,
                      {
                        backgroundColor: theme.glassTile,
                        borderColor: i === 0 || i === 4 || i === 8 ? theme.winGlow : theme.glassBorder,
                        borderWidth: i === 0 || i === 4 || i === 8 ? 1.5 : 1,
                      },
                    ]}
                  >
                    {c ? (
                      <AnimatedMark
                        player={c}
                        size={26}
                        color={c === 'X' ? theme.accentX : theme.accentO}
                        staticPreview
                      />
                    ) : null}
                  </View>
                ))}
              </View>
            ) : slide.demo === 'fade' ? (
              <View style={styles.fadeDemo}>
                {[1, 2, 3].map((n) => {
                  const isOldest = n === 1;
                  return (
                    <View
                      key={n}
                      style={[
                        styles.demoTile,
                        {
                          backgroundColor: isOldest ? theme.fadeWarningBg : theme.glassTile,
                          borderColor: isOldest ? theme.fadeWarning : theme.accentX,
                          borderStyle: isOldest ? 'dashed' : 'solid',
                          opacity: isOldest ? 0.65 : 1,
                        },
                      ]}
                    >
                      <AnimatedMark player="X" size={28} color={theme.accentX} staticPreview />
                      <Text
                        style={[
                          styles.demoLabel,
                          { color: isOldest ? theme.fadeWarning : theme.textSecondary },
                        ]}
                      >
                        {isOldest ? 'FADES' : `#${n}`}
                      </Text>
                    </View>
                  );
                })}
                <Ionicons name="arrow-forward" size={18} color={theme.accentPrimary} />
                <View
                  style={[
                    styles.demoTile,
                    {
                      backgroundColor: theme.accentXSoft,
                      borderColor: theme.accentX,
                    },
                  ]}
                >
                  <AnimatedMark player="X" size={28} color={theme.accentX} staticPreview />
                  <Text style={[styles.demoLabel, { color: theme.accentX }]}>NEW</Text>
                </View>
              </View>
            ) : (
              <View style={styles.themePills}>
                {[
                  { label: 'Light', bg: '#EDF5FF', fg: '#0F172A', ring: '#0284C7' },
                  { label: 'Dark', bg: '#0D152B', fg: '#F8FAFC', ring: '#38BDF8' },
                  { label: 'AMOLED', bg: '#000000', fg: '#FFFFFF', ring: '#22D3EE' },
                ].map((t) => (
                  <View
                    key={t.label}
                    style={[
                      styles.themeChip,
                      { backgroundColor: t.bg, borderColor: t.ring },
                    ]}
                  >
                    <View style={[styles.dot, { backgroundColor: t.ring }]} />
                    <Text style={[styles.themeChipText, { color: t.fg }]}>{t.label}</Text>
                  </View>
                ))}
              </View>
            )}
          </Animated.View>

          <Text style={[styles.title, { color: theme.textPrimary }]}>{slide.title}</Text>
          <Text style={[styles.body, { color: theme.textSecondary }]}>{slide.body}</Text>

          <View style={styles.dotsRow}>
            {SLIDES.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.progressDot,
                  {
                    width: idx === step ? 22 : 7,
                    backgroundColor: idx === step ? theme.accentPrimary : theme.glassBorder,
                  },
                ]}
              />
            ))}
          </View>

          <GlassButton
            label={step < SLIDES.length - 1 ? 'Next' : 'Enter Arena'}
            variant="primary"
            iconRight={step < SLIDES.length - 1 ? 'arrow-forward' : 'sparkles'}
            fullWidth
            onPress={() => {
              if (step < SLIDES.length - 1) setStep(step + 1);
              else onDone();
            }}
          />
        </GlassCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 380,
  },
  content: {
    padding: 24,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 11,
    letterSpacing: 1.4,
  },
  skip: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 13,
  },
  visual: {
    height: 158,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniGrid: {
    width: 148,
    height: 148,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  miniCell: {
    width: 45,
    height: 45,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fadeDemo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  demoTile: {
    width: 58,
    height: 70,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  demoLabel: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 9,
    letterSpacing: 0.5,
  },
  themePills: {
    flexDirection: 'row',
    gap: 10,
  },
  themeChip: {
    width: 84,
    height: 84,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  themeChipText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 12,
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  body: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 14,
    lineHeight: 20,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 4,
  },
  progressDot: {
    height: 7,
    borderRadius: 99,
  },
});
