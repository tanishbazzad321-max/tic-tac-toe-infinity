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
  grid5Wins: number;
  grid7Wins: number;
  grid7Matches: number;
  aiEasyWins: number;
  aiMediumWins: number;
  aiHardWins: number;
  aiHard5Wins: number;
  aiHard7Wins: number;
  fadesTriggered: number;
  currentStreak: number;
  bestStreak: number;
  totalCoinsEarned: number;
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
  coinsEarned: number;
  stake?: number;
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
  stake: number;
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
  /** Free in-game Infinity Coins earned strictly via matches, challenges & achievements. */
  coins: number;
  /** Cosmetics unlocked by spending free Infinity Coins in the Vault. */
  purchasedCosmeticIds: string[];
  stats: PlayerStats;
  unlockedAchievementIds: string[];
  /** Idempotent match completion ledger so the same match can never award XP/coins twice. */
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
  /** Optional friendly coin stake (0 for free match). */
  stake?: number;
}
