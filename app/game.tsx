import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { AiDifficulty, BoardSize, GameMode, OpponentType } from '@/engine/types';
import { GameScreen } from '@/features/game/GameScreen';

export default function GameRoute() {
  const params = useLocalSearchParams<{
    mode?: string;
    size?: string;
    opponent?: string;
    difficulty?: string;
    stake?: string;
  }>();

  const mode: GameMode = params.mode === 'classic' ? 'classic' : 'infinite';
  const rawSize = Number(params.size);
  const size: BoardSize = rawSize === 5 ? 5 : rawSize === 7 ? 7 : 3;
  const opponent: OpponentType =
    params.opponent === 'local' ? 'local' : params.opponent === 'online' ? 'online' : 'ai';
  const difficulty: AiDifficulty =
    params.difficulty === 'easy'
      ? 'easy'
      : params.difficulty === 'medium'
        ? 'medium'
        : 'hard';
  const parsedStake = Math.max(0, Math.floor(Number(params.stake) || 0));

  return (
    <GameScreen
      initialMode={mode}
      initialSize={size}
      initialOpponent={opponent}
      initialDifficulty={difficulty}
      initialStake={parsedStake}
    />
  );
}
