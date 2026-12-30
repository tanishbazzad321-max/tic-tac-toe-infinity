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
export const STARTING_COINS = 150;

export function generatePlayerTag(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let tag = '';
  for (let i = 0; i < 4; i++) {
    tag += chars[Math.floor(Math.random() * chars.length)];
  }
  return `#${tag}`;
}

export function createDefaultStats(): PlayerStats {
  return {
    totalMatches: 0,
    totalWins: 0,
    totalLosses: 0,
    draws: 0,
    classicWins: 0,
    infiniteWins: 0,
    bigBoardWins: 0,
    grid5Wins: 0,
    grid7Wins: 0,
    grid7Matches: 0,
    aiEasyWins: 0,
    aiMediumWins: 0,
    aiHardWins: 0,
    aiHard5Wins: 0,
    aiHard7Wins: 0,
    fadesTriggered: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalCoinsEarned: STARTING_COINS,
  };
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
    coins: STARTING_COINS,
    purchasedCosmeticIds: [],
    stats: createDefaultStats(),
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
        difficulty: 'medium',
        stake: 0,
      },
    },
    history: [],
  };
}

/**
 * Safely migrates older SaveDataV1 records missing coins or granular 5x5/7x7 stats.
 */
export function normalizeSaveData(raw: SaveDataV1): SaveDataV1 {
  const defaults = createDefaultStats();
  return {
    ...raw,
    coins: typeof raw.coins === 'number' && Number.isFinite(raw.coins) ? Math.max(0, Math.floor(raw.coins)) : STARTING_COINS,
    purchasedCosmeticIds: Array.isArray(raw.purchasedCosmeticIds) ? raw.purchasedCosmeticIds : [],
    stats: { ...defaults, ...(raw.stats ?? {}) },
    settings: {
      ...raw.settings,
      defaults: {
        mode: raw.settings?.defaults?.mode ?? 'infinite',
        size: raw.settings?.defaults?.size ?? 3,
        opponent: raw.settings?.defaults?.opponent ?? 'ai',
        difficulty: raw.settings?.defaults?.difficulty ?? 'medium',
        stake: raw.settings?.defaults?.stake ?? 0,
      },
    },
  };
}

/**
 * Smooth XP curve: Lv 1 -> 120 XP, Lv 2 -> +180 XP, Lv 3 -> +240 XP ...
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
  if (def.metric === 'achievementsUnlocked') return unlockedCount;
  return stats[def.metric] ?? 0;
}

export function isCosmeticUnlocked(item: CosmeticItem, save: SaveDataV1): boolean {
  if (item.defaultUnlocked) return true;
  if (save.purchasedCosmeticIds?.includes(item.id)) return true;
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
  let next = normalizeSaveData(save);
  if (next.dailyBucket.periodKey !== dayKey) {
    next = { ...next, dailyBucket: { periodKey: dayKey, progress: {}, claimedIds: [] } };
  }
  if (next.weeklyBucket.periodKey !== weekKey) {
    next = { ...next, weeklyBucket: { periodKey: weekKey, progress: {}, claimedIds: [] } };
  }
  return next;
}

function calculateMatchXp(input: MatchCompletionInput): number {
  if (input.moveCount < MIN_MOVES_FOR_XP) return 0;
  let xp = input.outcome === 'win' ? 40 : input.outcome === 'draw' ? 24 : 14;
  if (input.mode === 'infinite') xp += 10;
  if (input.size === 5) xp += 12;
  if (input.size === 7) xp += 20;
  if (input.opponent === 'ai' && input.outcome === 'win') {
    if (input.difficulty === 'medium') xp += 22;
    if (input.difficulty === 'hard') xp += 55;
  }
  return xp;
}

/**
 * Free in-game Infinity Coin payout formula.
 * Medium AI intentionally rewards strong coin payouts so players can reliably grind Vault cosmetics & room stakes!
 */
export function calculateMatchCoins(input: MatchCompletionInput): number {
  if (input.moveCount < MIN_MOVES_FOR_XP) return 0;
  let coins = input.outcome === 'win' ? 15 : input.outcome === 'draw' ? 10 : 5;
  if (input.size === 5) coins += 10;
  if (input.size === 7) coins += 20;
  if (input.opponent === 'ai' && input.outcome === 'win') {
    if (input.difficulty === 'easy') coins += 5;
    if (input.difficulty === 'medium') coins += 25; // Best consistent coin farm!
    if (input.difficulty === 'hard') coins += 60;
  }
  return coins;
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
      case 'aiMediumWins':
        delta = input.opponent === 'ai' && input.difficulty === 'medium' && input.outcome === 'win' ? 1 : 0;
        break;
      case 'aiHardWins':
        delta = input.opponent === 'ai' && input.difficulty === 'hard' && input.outcome === 'win' ? 1 : 0;
        break;
      case 'aiHard7Wins':
        delta = input.opponent === 'ai' && input.difficulty === 'hard' && input.size === 7 && input.outcome === 'win' ? 1 : 0;
        break;
      case 'bigBoardMatches':
        delta = input.size >= 5 ? 1 : 0;
        break;
      case 'grid7Matches':
        delta = input.size === 7 ? 1 : 0;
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
  coinsEarned: number;
  stakeDelta: number;
  newlyUnlocked: AchievementDef[];
  leveledUpTo: number | null;
}

/**
 * Pure, idempotent match completion reducer.
 * Tracks XP, free Infinity Coins, stake payout, granular 5x5/7x7 Hard AI stats, and achievements.
 */
export function recordCompletedMatch(
  rawSave: SaveDataV1,
  input: MatchCompletionInput,
  now: Date = new Date()
): ProgressionOutcome {
  const save = ensureCurrentBuckets(rawSave, now);
  if (save.processedMatchIds.includes(input.matchId)) {
    return { save, xpEarned: 0, coinsEarned: 0, stakeDelta: 0, newlyUnlocked: [], leveledUpTo: null };
  }

  const prevLevel = getLevelInfo(save.xp).level;
  const stats: PlayerStats = { ...save.stats };
  stats.totalMatches += 1;
  stats.fadesTriggered += Math.max(0, input.fadesTriggered);
  if (input.size === 7) stats.grid7Matches += 1;

  if (input.outcome === 'win') {
    stats.totalWins += 1;
    stats.currentStreak += 1;
    stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);
    if (input.mode === 'classic') stats.classicWins += 1;
    if (input.mode === 'infinite') stats.infiniteWins += 1;
    if (input.size >= 5) stats.bigBoardWins += 1;
    if (input.size === 5) stats.grid5Wins += 1;
    if (input.size === 7) stats.grid7Wins += 1;
    if (input.opponent === 'ai') {
      if (input.difficulty === 'easy') stats.aiEasyWins += 1;
      if (input.difficulty === 'medium') stats.aiMediumWins += 1;
      if (input.difficulty === 'hard') {
        stats.aiHardWins += 1;
        if (input.size === 5) stats.aiHard5Wins += 1;
        if (input.size === 7) stats.aiHard7Wins += 1;
      }
    }
  } else if (input.outcome === 'draw') {
    stats.draws += 1;
    stats.currentStreak = 0;
  } else {
    stats.totalLosses += 1;
    stats.currentStreak = 0;
  }

  const stake = Math.max(0, Math.min(save.coins, Math.floor(input.stake ?? 0)));
  const stakeDelta =
    input.moveCount < MIN_MOVES_FOR_XP || stake === 0
      ? 0
      : input.outcome === 'win'
        ? stake
        : input.outcome === 'loss'
          ? -stake
          : 0;

  const xpEarned = calculateMatchXp(input);
  const baseCoins = calculateMatchCoins(input);
  let totalXp = save.xp + xpEarned;
  let coinsDelta = baseCoins + stakeDelta;
  let bonusCoins = 0;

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
        bonusCoins += def.coinReward;
        changed = true;
      }
    }
  }

  const totalCoinsNet = coinsDelta + bonusCoins;
  const nextCoins = Math.max(0, save.coins + totalCoinsNet);
  stats.totalCoinsEarned += Math.max(0, baseCoins + Math.max(0, stakeDelta) + bonusCoins);

  const dailyTemplates = getSeededDailyChallenges(save.dailyBucket.periodKey);
  const weeklyTemplates = getSeededWeeklyChallenges(save.weeklyBucket.periodKey);
  const countForChallenges = input.moveCount >= MIN_MOVES_FOR_XP;

  const dailyBucket = countForChallenges
    ? { ...save.dailyBucket, progress: applyChallengeDeltas(dailyTemplates, save.dailyBucket.progress, input) }
    : save.dailyBucket;
  const weeklyBucket = countForChallenges
    ? { ...save.weeklyBucket, progress: applyChallengeDeltas(weeklyTemplates, save.weeklyBucket.progress, input) }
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
    coinsEarned: baseCoins + stakeDelta,
    stake: stake > 0 ? stake : undefined,
  };

  const nextLevel = getLevelInfo(totalXp).level;
  return {
    save: {
      ...save,
      xp: totalXp,
      coins: nextCoins,
      stats,
      unlockedAchievementIds: Array.from(unlocked),
      processedMatchIds: [...save.processedMatchIds.slice(-249), input.matchId],
      dailyBucket,
      weeklyBucket,
      history: [record, ...save.history].slice(0, 50),
    },
    xpEarned,
    coinsEarned: baseCoins,
    stakeDelta,
    newlyUnlocked,
    leveledUpTo: nextLevel > prevLevel ? nextLevel : null,
  };
}

/**
 * Idempotent reward claim for a completed Daily or Weekly challenge (XP + Infinity Coins).
 */
export function claimChallengeReward(
  rawSave: SaveDataV1,
  cadence: 'daily' | 'weekly',
  challengeId: string,
  now: Date = new Date()
): { save: SaveDataV1; claimedXp: number; claimedCoins: number; leveledUpTo: number | null } {
  const save = ensureCurrentBuckets(rawSave, now);
  const bucket = cadence === 'daily' ? save.dailyBucket : save.weeklyBucket;
  if (bucket.claimedIds.includes(challengeId)) {
    return { save, claimedXp: 0, claimedCoins: 0, leveledUpTo: null };
  }

  const pool =
    cadence === 'daily'
      ? getSeededDailyChallenges(bucket.periodKey)
      : getSeededWeeklyChallenges(bucket.periodKey);
  const def = pool.find((c) => c.id === challengeId);
  if (!def || (bucket.progress[challengeId] ?? 0) < def.target) {
    return { save, claimedXp: 0, claimedCoins: 0, leveledUpTo: null };
  }

  const prevLevel = getLevelInfo(save.xp).level;
  const nextXp = save.xp + def.xpReward;
  const nextLevel = getLevelInfo(nextXp).level;
  const nextBucket = { ...bucket, claimedIds: [...bucket.claimedIds, challengeId] };

  return {
    save: {
      ...save,
      xp: nextXp,
      coins: save.coins + def.coinReward,
      stats: { ...save.stats, totalCoinsEarned: save.stats.totalCoinsEarned + def.coinReward },
      dailyBucket: cadence === 'daily' ? nextBucket : save.dailyBucket,
      weeklyBucket: cadence === 'weekly' ? nextBucket : save.weeklyBucket,
    },
    claimedXp: def.xpReward,
    claimedCoins: def.coinReward,
    leveledUpTo: nextLevel > prevLevel ? nextLevel : null,
  };
}

/**
 * Spend free earned Infinity Coins to unlock a Vault cosmetic item immediately.
 */
export function purchaseCosmeticWithCoins(
  rawSave: SaveDataV1,
  item: CosmeticItem
): { ok: true; save: SaveDataV1 } | { ok: false; error: string } {
  const save = normalizeSaveData(rawSave);
  if (isCosmeticUnlocked(item, save)) {
    return { ok: true, save };
  }
  const price = item.coinPrice ?? 0;
  if (price <= 0) {
    return { ok: false, error: 'Unlock via achievement requirement.' };
  }
  if (save.coins < price) {
    return { ok: false, error: `Need ${price - save.coins} more Coins. Play Medium AI or claim challenges!` };
  }
  return {
    ok: true,
    save: {
      ...save,
      coins: save.coins - price,
      purchasedCosmeticIds: [...save.purchasedCosmeticIds, item.id],
    },
  };
}
