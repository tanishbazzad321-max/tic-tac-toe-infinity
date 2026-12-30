import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { triggerSelection } from '@/audio/haptics';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassSheet } from '@/components/glass/GlassSheet';
import { getRuleSummary } from '@/engine/rules';
import { AiDifficulty, BoardSize, GameMode, OpponentType } from '@/engine/types';
import { useTheme } from '@/theme/ThemeProvider';

interface GameSetupSheetProps {
  visible: boolean;
  onClose: () => void;
  initialMode: GameMode;
  initialSize: BoardSize;
  initialOpponent: OpponentType;
  initialDifficulty: AiDifficulty;
  initialStake?: number;
  availableCoins?: number;
  onLaunch: (config: {
    mode: GameMode;
    size: BoardSize;
    opponent: OpponentType;
    difficulty: AiDifficulty;
    stake: number;
  }) => void;
}

function PillOption<T extends string | number>({
  active,
  label,
  sublabel,
  icon,
  onPress,
}: {
  active: boolean;
  label: string;
  sublabel?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={() => {
        triggerSelection();
        onPress();
      }}
      style={[
        styles.pill,
        {
          backgroundColor: active ? theme.accentPrimary : theme.glassTile,
          borderColor: active ? 'rgba(255,255,255,0.4)' : theme.glassBorder,
        },
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={16}
          color={active ? theme.accentPrimaryText : theme.textSecondary}
        />
      ) : null}
      <View style={{ alignItems: 'center' }}>
        <Text
          style={[
            styles.pillLabel,
            { color: active ? theme.accentPrimaryText : theme.textPrimary },
          ]}
        >
          {label}
        </Text>
        {sublabel ? (
          <Text
            style={[
              styles.pillSub,
              {
                color: active
                  ? theme.accentPrimaryText
                  : theme.textMuted,
                opacity: active ? 0.85 : 1,
              },
            ]}
          >
            {sublabel}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export function GameSetupSheet({
  visible,
  onClose,
  initialMode,
  initialSize,
  initialOpponent,
  initialDifficulty,
  initialStake = 0,
  availableCoins = 0,
  onLaunch,
}: GameSetupSheetProps) {
  const { theme } = useTheme();
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [size, setSize] = useState<BoardSize>(initialSize);
  const [opponent, setOpponent] = useState<OpponentType>(initialOpponent);
  const [difficulty, setDifficulty] = useState<AiDifficulty>(initialDifficulty);
  const [stake, setStake] = useState<number>(initialStake);

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setSize(initialMode === 'classic' ? 3 : initialSize);
      setOpponent(initialOpponent);
      setDifficulty(initialDifficulty);
      setStake(initialStake <= availableCoins ? initialStake : 0);
    }
  }, [visible, initialMode, initialSize, initialOpponent, initialDifficulty, initialStake, availableCoins]);

  const effectiveSize: BoardSize = mode === 'classic' ? 3 : size;
  const ruleLine = getRuleSummary(mode, effectiveSize);

  return (
    <GlassSheet
      visible={visible}
      onClose={onClose}
      title="Match Setup"
      subtitle="Saved automatically for instant rematches"
    >
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>MODE</Text>
        <View style={styles.row}>
          <PillOption
            active={mode === 'classic'}
            icon="grid-outline"
            label="Classic"
            sublabel="3×3"
            onPress={() => {
              setMode('classic');
              setSize(3);
            }}
          />
          <PillOption
            active={mode === 'infinite'}
            icon="infinite-outline"
            label="Infinite"
            sublabel="Fade Last Leap"
            onPress={() => setMode('infinite')}
          />
        </View>
      </View>

      {mode === 'infinite' ? (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>BOARD SIZE</Text>
          <View style={styles.row}>
            <PillOption active={size === 3} label="3×3" sublabel="Max 3" onPress={() => setSize(3)} />
            <PillOption active={size === 5} label="5×5" sublabel="Connect 4" onPress={() => setSize(5)} />
            <PillOption active={size === 7} label="7×7" sublabel="Connect 4" onPress={() => setSize(7)} />
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>OPPONENT</Text>
        <View style={styles.row}>
          <PillOption
            active={opponent === 'ai'}
            icon="hardware-chip-outline"
            label="vs AI"
            onPress={() => setOpponent('ai')}
          />
          <PillOption
            active={opponent === 'local'}
            icon="people-outline"
            label="Local 2P"
            onPress={() => setOpponent('local')}
          />
          <PillOption
            active={opponent === 'online'}
            icon="globe-outline"
            label="Rooms"
            onPress={() => setOpponent('online')}
          />
        </View>
      </View>

      {opponent === 'ai' ? (
        <>
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>AI DIFFICULTY</Text>
            <View style={styles.row}>
              <PillOption active={difficulty === 'easy'} label="Easy" sublabel="+20 Coins" onPress={() => setDifficulty('easy')} />
              <PillOption active={difficulty === 'medium'} label="Medium" sublabel="+40 Coins" onPress={() => setDifficulty('medium')} />
              <PillOption active={difficulty === 'hard'} label="Hard" sublabel="Unbeatable" onPress={() => setDifficulty('hard')} />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              COIN STAKE (OPTIONAL · BALANCE: {availableCoins})
            </Text>
            <View style={styles.row}>
              {[0, 25, 50, 100].map((amt) => {
                const disabled = amt > availableCoins;
                return (
                  <Pressable
                    key={amt}
                    disabled={disabled}
                    onPress={() => {
                      triggerSelection();
                      setStake(amt);
                    }}
                    style={[
                      styles.pill,
                      {
                        backgroundColor: stake === amt ? theme.coinSoft : theme.glassTile,
                        borderColor: stake === amt ? theme.coinColor : theme.glassBorder,
                        opacity: disabled ? 0.38 : 1,
                        minHeight: 42,
                        paddingVertical: 8,
                      },
                    ]}
                  >
                    <Text style={[styles.pillLabel, { color: stake === amt ? theme.coinColor : theme.textPrimary }]}>
                      {amt === 0 ? 'Free' : `${amt}`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      ) : null}

      {/* 1-line live rule preview */}
      <View
        style={[
          styles.ruleBanner,
          {
            backgroundColor: theme.glassTile,
            borderColor: theme.glassBorder,
          },
        ]}
      >
        <Ionicons name="information-circle-outline" size={16} color={theme.accentPrimary} />
        <Text style={[styles.ruleText, { color: theme.textSecondary }]}>{ruleLine}</Text>
      </View>

      <GlassButton
        testID="start-match-btn"
        label={opponent === 'online' ? 'Open Rooms Lobby' : stake > 0 ? `Play for ${stake * 2} Pot` : 'Start Match'}
        variant="primary"
        icon={opponent === 'online' ? 'globe-outline' : 'play'}
        fullWidth
        onPress={() => {
          onClose();
          onLaunch({ mode, size: effectiveSize, opponent, difficulty, stake: opponent === 'ai' ? stake : 0 });
        }}
      />
    </GlassSheet>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 11,
    letterSpacing: 1.2,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 50,
  },
  pillLabel: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 13.5,
  },
  pillSub: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 10,
    marginTop: 1,
  },
  ruleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  ruleText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 12.5,
    flex: 1,
  },
});
