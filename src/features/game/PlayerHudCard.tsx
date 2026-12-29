import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GlassCard } from '@/components/glass/GlassCard';
import { Player } from '@/engine/types';
import { useTheme } from '@/theme/ThemeProvider';

interface PlayerHudCardProps {
  player: Player;
  label: string;
  score: number;
  active: boolean;
  /** Number of active marks currently on the board (Infinite Mode). */
  activeMarks: number;
  maxMarks: number | null;
}

export function PlayerHudCard({
  player,
  label,
  score,
  active,
  activeMarks,
  maxMarks,
}: PlayerHudCardProps) {
  const { theme } = useTheme();
  const accent = player === 'X' ? theme.accentX : theme.accentO;
  const aboutToFade = maxMarks !== null && activeMarks >= maxMarks;

  return (
    <GlassCard
      radius={20}
      elevated={active}
      borderColor={active ? accent : theme.glassBorder}
      glowColor={active ? accent : undefined}
      style={styles.flex}
      contentStyle={styles.card}
    >
      <View style={styles.topRow}>
        <View style={styles.nameWrap}>
          <View
            style={[
              styles.markBadge,
              { backgroundColor: player === 'X' ? theme.accentXSoft : theme.accentOSoft },
            ]}
          >
            <Text style={[styles.markGlyph, { color: accent }]}>{player}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: theme.textPrimary }]} numberOfLines={1}>
              {label}
            </Text>
            <Text style={[styles.turnHint, { color: active ? accent : theme.textMuted }]}>
              {active ? 'TURN' : 'WAITING'}
            </Text>
          </View>
        </View>
        <Text style={[styles.score, { color: theme.textPrimary }]}>{score}</Text>
      </View>

      {maxMarks !== null ? (
        <View
          style={styles.pipsRow}
          accessibilityLabel={`${label} has ${activeMarks} of ${maxMarks} active marks`}
        >
          {Array.from({ length: maxMarks }).map((_, idx) => {
            const filled = idx < activeMarks;
            const isFadingPip = aboutToFade && idx === 0;
            return (
              <View
                key={idx}
                style={[
                  styles.pip,
                  {
                    backgroundColor: filled
                      ? isFadingPip
                        ? theme.fadeWarning
                        : accent
                      : theme.isDark
                        ? 'rgba(255,255,255,0.12)'
                        : 'rgba(15,23,42,0.10)',
                    opacity: isFadingPip ? 0.85 : 1,
                  },
                ]}
              />
            );
          })}
          {aboutToFade ? (
            <Text style={[styles.fadeTag, { color: theme.fadeWarning }]}>FADE</Text>
          ) : null}
        </View>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  card: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  nameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  markBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markGlyph: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 15,
  },
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 12.5,
  },
  turnHint: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 9,
    letterSpacing: 0.9,
  },
  score: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 22,
    fontVariant: ['tabular-nums'],
  },
  pipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pip: {
    flex: 1,
    height: 5,
    borderRadius: 99,
    maxWidth: 26,
  },
  fadeTag: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 8.5,
    letterSpacing: 0.6,
    marginLeft: 2,
  },
});
