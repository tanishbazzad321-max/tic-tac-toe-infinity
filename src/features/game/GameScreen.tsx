import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { triggerSuccess, triggerTap, triggerWarning } from '@/audio/haptics';
import { soundManager } from '@/audio/soundManager';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { computeAiMoveAsync } from '@/engine/ai';
import {
  acceptMutualDraw,
  applyMove,
  canOfferDraw,
  countActiveMarks,
  createInitialState,
  getFadePreviewIndex,
  getRuleSummary,
} from '@/engine/rules';
import { AiDifficulty, BoardSize, GameMode, GameState, OpponentType, Player } from '@/engine/types';
import { GameSetupSheet } from '@/features/home/GameSetupSheet';
import { useAppState } from '@/storage/AppStateProvider';
import { useTheme } from '@/theme/ThemeProvider';
import { GameBoard } from './GameBoard';
import { PlayerHudCard } from './PlayerHudCard';
import { ResultOverlay } from './ResultOverlay';

interface GameScreenProps {
  initialMode: GameMode;
  initialSize: BoardSize;
  initialOpponent: OpponentType;
  initialDifficulty: AiDifficulty;
  initialStake?: number;
}

export function GameScreen({
  initialMode,
  initialSize,
  initialOpponent,
  initialDifficulty,
  initialStake = 0,
}: GameScreenProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { save, completeMatch, updateSettings } = useAppState();

  const [config, setConfig] = useState({
    mode: initialMode,
    size: initialMode === 'classic' ? (3 as BoardSize) : initialSize,
    opponent: initialOpponent,
    difficulty: initialDifficulty,
    stake: Math.min(initialStake, save.coins),
  });

  // Synchronously initialized before first render so 5x5 & 7x7 boards render cleanly on frame 1!
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialState({ mode: config.mode, size: config.size, firstPlayer: 'X' })
  );
  const [scores, setScores] = useState<{ X: number; O: number }>({ X: 0, O: 0 });
  const [aiThinking, setAiThinking] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [lastXp, setLastXp] = useState(0);
  const [lastCoins, setLastCoins] = useState(0);
  const [lastStakeDelta, setLastStakeDelta] = useState(0);
  const [setupOpen, setSetupOpen] = useState(false);
  const [matchId, setMatchId] = useState(() => `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const fadesInMatchRef = useRef(0);
  const starterRef = useRef<Player>('X');
  const recordedMatchRef = useRef<string | null>(null);
  const aiGenRef = useRef(0);

  const finalizeMatch = useCallback(
    (finalState: GameState) => {
      if (recordedMatchRef.current === matchId) return;
      recordedMatchRef.current = matchId;

      if (finalState.status === 'won' && finalState.winner) {
        setScores((prev) => ({ ...prev, [finalState.winner!]: prev[finalState.winner!] + 1 }));
        soundManager.play('win');
        triggerSuccess();
      } else {
        soundManager.play('draw');
        triggerWarning();
      }

      const outcome =
        finalState.status === 'draw'
          ? 'draw'
          : finalState.winner === 'X'
            ? 'win'
            : 'loss';

      const res = completeMatch({
        matchId,
        mode: finalState.mode,
        size: finalState.size,
        opponent: config.opponent,
        difficulty: config.opponent === 'ai' ? config.difficulty : null,
        outcome,
        moveCount: finalState.moveCount,
        fadesTriggered: fadesInMatchRef.current,
        stake: config.opponent === 'ai' ? config.stake : 0,
      });

      setLastXp(res.xpEarned);
      setLastCoins(res.coinsEarned);
      setLastStakeDelta(res.stakeDelta);
      setTimeout(() => setShowResult(true), finalState.status === 'won' ? 650 : 250);
    },
    [completeMatch, config.difficulty, config.opponent, config.stake, matchId]
  );

  const commitMove = useCallback(
    (index: number) => {
      setGameState((prev) => {
        const res = applyMove(prev, index);
        if (!res.valid) return prev;
        if (res.fadedIndex !== null) {
          fadesInMatchRef.current += 1;
          soundManager.play('fade');
        }
        soundManager.play(prev.currentPlayer === 'X' ? 'place_x' : 'place_o');
        triggerTap(res.state.status === 'won' ? 'heavy' : 'medium');

        if (res.state.status !== 'playing') {
          setTimeout(() => finalizeMatch(res.state), 0);
        }
        return res.state;
      });
    },
    [finalizeMatch]
  );

  // Trigger non-blocking AI turn whenever it is O's turn in vs AI mode
  useEffect(() => {
    if (
      config.opponent !== 'ai' ||
      gameState.status !== 'playing' ||
      gameState.currentPlayer !== 'O'
    ) {
      setAiThinking(false);
      return;
    }

    const gen = ++aiGenRef.current;
    setAiThinking(true);
    let cancelled = false;

    computeAiMoveAsync(gameState, config.difficulty, {
      timeBudgetMs: gameState.size === 7 ? 380 : gameState.size === 5 ? 340 : 280,
    }).then((moveIdx) => {
      if (cancelled || aiGenRef.current !== gen) return;
      setAiThinking(false);
      if (moveIdx >= 0) {
        commitMove(moveIdx);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [gameState, config.opponent, config.difficulty, commitMove]);

  const startNewRound = useCallback(
    (nextConfig = config, alternateStarter = true) => {
      aiGenRef.current += 1;
      setAiThinking(false);
      setShowResult(false);
      fadesInMatchRef.current = 0;
      const nextStarter: Player =
        alternateStarter && nextConfig.opponent === 'local'
          ? starterRef.current === 'X'
            ? 'O'
            : 'X'
          : 'X';
      starterRef.current = nextStarter;
      setMatchId(`m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
      recordedMatchRef.current = null;
      setLastXp(0);
      setLastCoins(0);
      setLastStakeDelta(0);
      setConfig(nextConfig);
      setGameState(
        createInitialState({
          mode: nextConfig.mode,
          size: nextConfig.size,
          firstPlayer: nextStarter,
        })
      );
    },
    [config]
  );

  const handleCellPress = (index: number) => {
    if (aiThinking || gameState.status !== 'playing') return;
    if (config.opponent === 'ai' && gameState.currentPlayer !== 'X') return;
    commitMove(index);
  };

  const handleOfferDraw = () => {
    if (!canOfferDraw(gameState)) return;
    const next = acceptMutualDraw(gameState);
    setGameState(next);
    finalizeMatch(next);
  };

  const currentFadeIdx = getFadePreviewIndex(gameState);
  const diffLabel =
    config.difficulty === 'hard'
      ? 'Unbeatable'
      : config.difficulty === 'medium'
        ? 'Medium'
        : 'Easy';

  return (
    <AmbientBackdrop>
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top + 10, 18),
            paddingBottom: Math.max(insets.bottom + 14, 22),
          },
        ]}
      >
        {/* Top Navigation Pill Bar */}
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to home"
            onPress={() => router.back()}
            style={[
              styles.roundBtn,
              {
                backgroundColor: theme.glassSurface,
                borderColor: theme.glassBorder,
              },
            ]}
          >
            <Ionicons name="chevron-back" size={22} color={theme.textPrimary} />
          </Pressable>

          <GlassCard radius={99} noPadding contentStyle={styles.modePill}>
            <Ionicons
              name={gameState.mode === 'infinite' ? 'infinite' : 'grid-outline'}
              size={14}
              color={theme.accentPrimary}
            />
            <Text style={[styles.modeText, { color: theme.textPrimary }]}>
              {gameState.mode === 'infinite' ? 'Infinite' : 'Classic'} · {gameState.size}×{gameState.size}
            </Text>
            {config.opponent === 'ai' ? (
              <Text style={[styles.diffText, { color: theme.accentPrimary }]}>
                {diffLabel}
              </Text>
            ) : null}
          </GlassCard>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Match setup"
            onPress={() => setSetupOpen(true)}
            style={[
              styles.roundBtn,
              {
                backgroundColor: theme.glassSurface,
                borderColor: theme.glassBorder,
              },
            ]}
          >
            <Ionicons name="options-outline" size={20} color={theme.textPrimary} />
          </Pressable>
        </View>

        {/* Floating Player HUD */}
        <View style={styles.hudRow}>
          <PlayerHudCard
            player="X"
            label={config.opponent === 'ai' ? save.profile.nickname : 'Player X'}
            score={scores.X}
            active={gameState.status === 'playing' && gameState.currentPlayer === 'X'}
            activeMarks={countActiveMarks(gameState, 'X')}
            maxMarks={gameState.maxMarks}
          />
          <PlayerHudCard
            player="O"
            label={config.opponent === 'ai' ? `AI (${diffLabel})` : 'Player O'}
            score={scores.O}
            active={gameState.status === 'playing' && gameState.currentPlayer === 'O'}
            activeMarks={countActiveMarks(gameState, 'O')}
            maxMarks={gameState.maxMarks}
          />
        </View>

        {/* Move Telemetry / Fade Telegraph / AI Thinking Strip */}
        <View style={styles.statusStrip}>
          {aiThinking ? (
            <Animated.View
              entering={FadeIn.duration(150)}
              style={[
                styles.statusPill,
                {
                  backgroundColor: theme.accentXSoft,
                  borderColor: theme.accentX,
                },
              ]}
            >
              <ActivityIndicator size="small" color={theme.accentX} />
              <Text style={[styles.statusText, { color: theme.accentX }]}>AI thinking…</Text>
            </Animated.View>
          ) : currentFadeIdx !== null ? (
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: theme.fadeWarningBg,
                  borderColor: theme.fadeWarning,
                },
              ]}
            >
              <Ionicons name="hourglass-outline" size={14} color={theme.fadeWarning} />
              <Text style={[styles.statusText, { color: theme.fadeWarning }]}>
                {gameState.currentPlayer}’s oldest mark fades next (unless winning!)
              </Text>
            </View>
          ) : (
            <Text style={[styles.ruleLine, { color: theme.textSecondary }]}>
              {getRuleSummary(gameState.mode, gameState.size)}
            </Text>
          )}
        </View>

        {/* Centered Frosted Glass Game Board */}
        <View style={styles.boardStage}>
          <GameBoard
            state={gameState}
            boardStyle={save.equipped.boardStyle}
            markStyle={save.equipped.markStyle}
            winEffect={save.equipped.winEffect}
            inputDisabled={aiThinking || showResult}
            onCellPress={handleCellPress}
          />
        </View>

        {/* Bottom Actions Bar */}
        <View style={styles.bottomBar}>
          <GlassCard radius={16} noPadding contentStyle={styles.moveCounter}>
            <Text style={[styles.moveLabel, { color: theme.textMuted }]}>MOVES</Text>
            <Text style={[styles.moveValue, { color: theme.textPrimary }]}>
              {gameState.moveCount}
              {gameState.turnCap ? `/${gameState.turnCap}` : ''}
            </Text>
          </GlassCard>

          {canOfferDraw(gameState) ? (
            <GlassButton
              label="Offer Draw"
              compact
              icon="git-compare-outline"
              onPress={handleOfferDraw}
            />
          ) : null}

          <GlassButton
            label="Restart"
            compact
            icon="refresh"
            onPress={() => startNewRound(config, false)}
          />
        </View>
      </View>

      <ResultOverlay
        visible={showResult}
        winner={gameState.winner}
        drawReason={gameState.drawReason}
        opponent={config.opponent}
        moveCount={gameState.moveCount}
        xpEarned={lastXp}
        coinsEarned={lastCoins}
        stakeDelta={lastStakeDelta}
        onRematch={() => startNewRound(config, true)}
        onChangeSetup={() => {
          setShowResult(false);
          setSetupOpen(true);
        }}
        onHome={() => router.back()}
      />

      <GameSetupSheet
        visible={setupOpen}
        onClose={() => setSetupOpen(false)}
        initialMode={config.mode}
        initialSize={config.size}
        initialOpponent={config.opponent}
        initialDifficulty={config.difficulty}
        initialStake={config.stake}
        availableCoins={save.coins}
        onLaunch={(next) => {
          updateSettings({ defaults: next });
          if (next.opponent === 'online') {
            router.push('/online');
            return;
          }
          setScores({ X: 0, O: 0 });
          startNewRound(next, false);
        }}
      />
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  roundBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  modeText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  diffText: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 11,
  },
  hudRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statusStrip: {
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
  },
  statusText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 11.5,
  },
  ruleLine: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 11.5,
    textAlign: 'center',
  },
  boardStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  moveCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  moveLabel: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 10,
    letterSpacing: 1,
  },
  moveValue: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
});
