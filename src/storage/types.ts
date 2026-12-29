import {
  AvatarId,
  BoardStyleId,
  FrameId,
  MarkStyleId,
  SoundPackId,
  WinEffectId,
} from '@/config/cosmetics';
import { LocaleCode } from '@/config/i18n';
import { AiDifficulty, BoardSize, GameMode, OpponentType } from '@/engine/types';
import { AnimationIntensity } from '@/theme/ThemeProvider';
import { ThemeId } from '@/theme/tokens';

export interface PlayerProfile {
  nickname: string;
  playerTag: string;
  avatarId: AvatarId;
  frameId: FrameId;
  createdAt: string;
}

export interface PlayerStats {
  totalMatches: number;
  totalWins: number;
  totalLosses: number;
  draws: number;
  classicWins: number;
  infiniteWins: number;
  bigBoardWins: number;
  grid7Wins: number;
  aiEasyWins: number;
  aiMediumWins: number;
  aiHardWins: number;
  fadesTriggered: number;
  currentStreak: number;
  bestStreak: number;
}

export interface MatchRecord {
  id: string;
  timestamp: string;
  mode: GameMode;
  size: BoardSize;
  opponent: OpponentType;
  difficulty: AiDifficulty | null;
  outcome: 'win' | 'loss' | 'draw';
  moveCount: number;
  xpEarned: number;
}

export interface ChallengeProgressBucket {
  periodKey: string;
  progress: Record<string, number>;
  claimedIds: string[];
}

export interface EquippedCosmetics {
  themeId: ThemeId;
  boardStyle: BoardStyleId;
  markStyle: MarkStyleId;
  soundPack: SoundPackId;
  winEffect: WinEffectId;
}

export interface GameDefaults {
  mode: GameMode;
  size: BoardSize;
  opponent: OpponentType;
  difficulty: AiDifficulty;
}

export interface UserSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  tiltEnabled: boolean;
  animationIntensity: AnimationIntensity;
  reducedMotionOverride: boolean | null;
  locale: LocaleCode;
  defaults: GameDefaults;
}

export interface SaveDataV1 {
  schemaVersion: 1;
  hasSeenIntro: boolean;
  profile: PlayerProfile;
  xp: number;
  stats: PlayerStats;
  unlockedAchievementIds: string[];
  /** Idempotent match completion ledger so the same match can never award XP twice. */
  processedMatchIds: string[];
  dailyBucket: ChallengeProgressBucket;
  weeklyBucket: ChallengeProgressBucket;
  equipped: EquippedCosmetics;
  settings: UserSettings;
  history: MatchRecord[];
}

export interface MatchCompletionInput {
  matchId: string;
  mode: GameMode;
  size: BoardSize;
  opponent: OpponentType;
  difficulty: AiDifficulty | null;
  outcome: 'win' | 'loss' | 'draw';
  moveCount: number;
  fadesTriggered: number;
}
