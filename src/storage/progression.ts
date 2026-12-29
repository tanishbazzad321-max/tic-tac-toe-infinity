import { ACHIEVEMENTS, AchievementDef } from '@/config/achievements';
import { ChallengeTemplate } from '@/config/challenges';
import { CosmeticItem } from '@/config/cosmetics';
import { DEFAULT_THEME_ID } from '@/theme/themes';
import {
  getLocalDayKey,
  getLocalWeekKey,
  getSeededDailyChallenges,
  getSeededWeeklyChallenges,
} from './challengeSeeder';
import { MatchCompletionInput, PlayerStats, SaveDataV1 } from './types';

export const MIN_MOVES_FOR_XP = 4;

export function generatePlayerTag(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let tag = '';
  for (let i = 0; i < 4; i++) {
    tag += chars[Math.floor(Math.random() * chars.length)];
  }
  return `#${tag}`;
}

export function createDefaultSaveData(now: Date = new Date()): SaveDataV1 {
  return {
    schemaVersion: 1,
    hasSeenIntro: false,
    profile: {
      nickname: 'Player',
      playerTag: generatePlayerTag(),
      avatarId: 'infinity',
      frameId: 'glass',
      createdAt: now.toISOString(),
    },
    xp: 0,
    stats: {
      totalMatches: 0,
      totalWins: 0,
      totalLosses: 0,
      draws: 0,
      classicWins: 0,
      infiniteWins: 0,
      bigBoardWins: 0,
      grid7Wins: 0,
      aiEasyWins: 0,
      aiMediumWins: 0,
      aiHardWins: 0,
      fadesTriggered: 0,
      currentStreak: 0,
      bestStreak: 0,
    },
    unlockedAchievementIds: [],
    processedMatchIds: [],
    dailyBucket: { periodKey: getLocalDayKey(now), progress: {}, claimedIds: [] },
    weeklyBucket: { periodKey: getLocalWeekKey(now), progress: {}, claimedIds: [] },
    equipped: {
      themeId: DEFAULT_THEME_ID,
      boardStyle: 'frosted',
      markStyle: 'classic_glow',
      soundPack: 'crystal',
      winEffect: 'sparkles',
    },
    settings: {
      soundEnabled: true,
      hapticsEnabled: true,
      tiltEnabled: true,
      animationIntensity: 'full',
      reducedMotionOverride: null,
      locale: 'en',
      defaults: {
        mode: 'infinite',
        size: 3,
        opponent: 'ai',
        difficulty: 'hard',
      },
    },
    history: [],
  };
}

/**
 * Smooth boutique XP progression curve:
 * Lv 1 -> 120 XP, Lv 2 -> +180 XP, Lv 3 -> +240 XP ...
 */
export function getLevelInfo(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
} {
  let level = 1;
  let remaining = Math.max(0, Math.floor(xp));
  let requirement = 120;
  while (remaining >= requirement) {
    remaining -= requirement;
    level++;
    requirement = 120 + (level - 1) * 60;
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: requirement,
    progress: requirement > 0 ? Math.min(1, remaining / requirement) : 0,
  };
}

export function getAchievementProgressValue(
  stats: PlayerStats,
  unlockedCount: number,
  def: AchievementDef
): number {
  switch (def.metric) {
    case 'achievementsUnlocked':
      return unlockedCount;
    default:
      return stats[def.metric] ?? 0;
  }
}

export function isCosmeticUnlocked(
  item: CosmeticItem,
  save: SaveDataV1
): boolean {
  if (item.defaultUnlocked) return true;
  const { level } = getLevelInfo(save.xp);
  if (item.minLevel !== undefined && level >= item.minLevel) return true;
  if (item.requiredAchievement && save.unlockedAchievementIds.includes(item.requiredAchievement)) {
    return true;
  }
  return false;
}

export function ensureCurrentBuckets(save: SaveDataV1, now: Date = new Date()): SaveDataV1 {
  const dayKey = getLocalDayKey(now);
  const weekKey = getLocalWeekKey(now);
  let next = save;
  if (save.dailyBucket.periodKey !== dayKey) {
    next = {
      ...next,
      dailyBucket: { periodKey: dayKey, progress: {}, claimedIds: [] },
    };
  }
  if (save.weeklyBucket.periodKey !== weekKey) {
    next = {
      ...next,
      weeklyBucket: { periodKey: weekKey, progress: {}, claimedIds: [] },
    };
  }
  return next;
}

function calculateMatchXp(input: MatchCompletionInput): number {
  if (input.moveCount < MIN_MOVES_FOR_XP) {
    return 0; // Anti-restart-farming guard
  }
  let xp = input.outcome === 'win' ? 40 : input.outcome === 'draw' ? 24 : 14;
  if (input.mode === 'infinite') xp += 10;
  if (input.size === 5) xp += 10;
  if (input.size === 7) xp += 18;
  if (input.opponent === 'ai' && input.outcome === 'win') {
    if (input.difficulty === 'medium') xp += 18;
    if (input.difficulty === 'hard') xp += 45;
  }
  return xp;
}

function applyChallengeDeltas(
  challenges: ChallengeTemplate[],
  bucketProgress: Record<string, number>,
  input: MatchCompletionInput
): Record<string, number> {
  const next: Record<string, number> = { ...bucketProgress };
  for (const ch of challenges) {
    let delta = 0;
    switch (ch.metric) {
      case 'matchesPlayed':
        delta = 1;
        break;
      case 'wins':
        delta = input.outcome === 'win' ? 1 : 0;
        break;
      case 'infiniteMatches':
        delta = input.mode === 'infinite' ? 1 : 0;
        break;
      case 'aiWins':
        delta = input.opponent === 'ai' && input.outcome === 'win' ? 1 : 0;
        break;
      case 'bigBoardMatches':
        delta = input.size >= 5 ? 1 : 0;
        break;
      case 'classicWins':
        delta = input.mode === 'classic' && input.outcome === 'win' ? 1 : 0;
        break;
      case 'fadesTriggered':
        delta = input.fadesTriggered;
        break;
    }
    if (delta > 0) {
      next[ch.id] = Math.min(ch.target, (next[ch.id] ?? 0) + delta);
    }
  }
  return next;
}

export interface ProgressionOutcome {
  save: SaveDataV1;
  xpEarned: number;
  newlyUnlocked: AchievementDef[];
  leveledUpTo: number | null;
}

/**
 * Pure, idempotent match completion reducer.
 * Guarantees no duplicate XP or achievement awards for the same matchId.
 */
export function recordCompletedMatch(
  rawSave: SaveDataV1,
  input: MatchCompletionInput,
  now: Date = new Date()
): ProgressionOutcome {
  const save = ensureCurrentBuckets(rawSave, now);
  if (save.processedMatchIds.includes(input.matchId)) {
    return { save, xpEarned: 0, newlyUnlocked: [], leveledUpTo: null };
  }

  const prevLevel = getLevelInfo(save.xp).level;
  const stats: PlayerStats = { ...save.stats };
  stats.totalMatches += 1;
  stats.fadesTriggered += Math.max(0, input.fadesTriggered);

  if (input.outcome === 'win') {
    stats.totalWins += 1;
    stats.currentStreak += 1;
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
    if (input.mode === 'classic') stats.classicWins += 1;
    if (input.mode === 'infinite') stats.infiniteWins += 1;
    if (input.size >= 5) stats.bigBoardWins += 1;
    if (input.size === 7) stats.grid7Wins += 1;
    if (input.opponent === 'ai') {
      if (input.difficulty === 'easy') stats.aiEasyWins += 1;
      if (input.difficulty === 'medium') stats.aiMediumWins += 1;
      if (input.difficulty === 'hard') stats.aiHardWins += 1;
    }
  } else if (input.outcome === 'draw') {
    stats.draws += 1;
    stats.currentStreak = 0;
  } else {
    stats.totalLosses += 1;
    stats.currentStreak = 0;
  }

  let xpEarned = calculateMatchXp(input);
  let totalXp = save.xp + xpEarned;

  // Evaluate newly unlocked achievements (including meta 'collector' achievement)
  const unlocked = new Set(save.unlockedAchievementIds);
  const newlyUnlocked: AchievementDef[] = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const def of ACHIEVEMENTS) {
      if (unlocked.has(def.id)) continue;
      const val = getAchievementProgressValue(stats, unlocked.size, def);
      if (val >= def.target) {
        unlocked.add(def.id);
        newlyUnlocked.push(def);
        totalXp += def.xpReward;
        changed = true;
      }
    }
  }

  // Update Daily & Weekly challenge progress (only count valid completed matches with >= MIN_MOVES_FOR_XP)
  const dailyTemplates = getSeededDailyChallenges(save.dailyBucket.periodKey);
  const weeklyTemplates = getSeededWeeklyChallenges(save.weeklyBucket.periodKey);
  const countForChallenges = input.moveCount >= MIN_MOVES_FOR_XP;

  const dailyBucket = countForChallenges
    ? {
        ...save.dailyBucket,
        progress: applyChallengeDeltas(dailyTemplates, save.dailyBucket.progress, input),
      }
    : save.dailyBucket;
  const weeklyBucket = countForChallenges
    ? {
        ...save.weeklyBucket,
        progress: applyChallengeDeltas(weeklyTemplates, save.weeklyBucket.progress, input),
      }
    : save.weeklyBucket;

  const record = {
    id: input.matchId,
    timestamp: now.toISOString(),
    mode: input.mode,
    size: input.size,
    opponent: input.opponent,
    difficulty: input.difficulty,
    outcome: input.outcome,
    moveCount: input.moveCount,
    xpEarned,
  };

  const nextLevel = getLevelInfo(totalXp).level;
  const nextSave: SaveDataV1 = {
    ...save,
    xp: totalXp,
    stats,
    unlockedAchievementIds: Array.from(unlocked),
    processedMatchIds: [...save.processedMatchIds.slice(-199), input.matchId],
    dailyBucket,
    weeklyBucket,
    history: [record, ...save.history].slice(0, 40),
  };

  return {
    save: nextSave,
    xpEarned,
    newlyUnlocked,
    leveledUpTo: nextLevel > prevLevel ? nextLevel : null,
  };
}

/**
 * Idempotent reward claim for a completed Daily or Weekly challenge.
 */
export function claimChallengeReward(
  rawSave: SaveDataV1,
  cadence: 'daily' | 'weekly',
  challengeId: string,
  now: Date = new Date()
): { save: SaveDataV1; claimedXp: number; leveledUpTo: number | null } {
  const save = ensureCurrentBuckets(rawSave, now);
  const bucket = cadence === 'daily' ? save.dailyBucket : save.weeklyBucket;
  if (bucket.claimedIds.includes(challengeId)) {
    return { save, claimedXp: 0, leveledUpTo: null };
  }

  const pool =
    cadence === 'daily'
      ? getSeededDailyChallenges(bucket.periodKey)
      : getSeededWeeklyChallenges(bucket.periodKey);
  const def = pool.find((c) => c.id === challengeId);
  if (!def) {
    return { save, claimedXp: 0, leveledUpTo: null };
  }

  const progress = bucket.progress[challengeId] ?? 0;
  if (progress < def.target) {
    return { save, claimedXp: 0, leveledUpTo: null };
  }

  const prevLevel = getLevelInfo(save.xp).level;
  const nextXp = save.xp + def.xpReward;
  const nextLevel = getLevelInfo(nextXp).level;
  const nextBucket = {
    ...bucket,
    claimedIds: [...bucket.claimedIds, challengeId],
  };

  return {
    save: {
      ...save,
      xp: nextXp,
      dailyBucket: cadence === 'daily' ? nextBucket : save.dailyBucket,
      weeklyBucket: cadence === 'weekly' ? nextBucket : save.weeklyBucket,
    },
    claimedXp: def.xpReward,
    leveledUpTo: nextLevel > prevLevel ? nextLevel : null,
  };
}
