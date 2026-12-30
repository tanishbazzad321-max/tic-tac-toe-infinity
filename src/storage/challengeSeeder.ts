import {
  ChallengeTemplate,
  DAILY_CHALLENGE_POOL,
  WEEKLY_CHALLENGE_POOL,
} from '@/config/challenges';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickFromTier<T extends { tier: string }>(
  pool: T[],
  tier: string,
  count: number,
  seedKey: string
): T[] {
  const filtered = pool.filter((item) => item.tier === tier);
  const scored = filtered.map((item, idx) => ({
    item,
    score: hashString(`${seedKey}:${tier}:${idx}`),
  }));
  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, Math.min(count, scored.length)).map((s) => s.item);
}

export function getLocalDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLocalWeekKey(date: Date = new Date()): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = (day === 0 ? -6 : 1) - day; // Monday start
  copy.setDate(copy.getDate() + diff);
  return `W-${getLocalDayKey(copy)}`;
}

/**
 * Seeds 4 daily challenges spanning Low -> Medium (coin farm) -> High difficulty.
 */
export function getSeededDailyChallenges(dayKey: string = getLocalDayKey()): ChallengeTemplate[] {
  return [
    ...pickFromTier(DAILY_CHALLENGE_POOL, 'low', 1, `daily:${dayKey}`),
    ...pickFromTier(DAILY_CHALLENGE_POOL, 'medium', 2, `daily:${dayKey}`),
    ...pickFromTier(DAILY_CHALLENGE_POOL, 'high', 1, `daily:${dayKey}`),
  ];
}

/**
 * Seeds 4 multi-day / week-long challenges spanning Medium -> High -> Extreme!
 */
export function getSeededWeeklyChallenges(weekKey: string = getLocalWeekKey()): ChallengeTemplate[] {
  return [
    ...pickFromTier(WEEKLY_CHALLENGE_POOL, 'medium', 1, `weekly:${weekKey}`),
    ...pickFromTier(WEEKLY_CHALLENGE_POOL, 'high', 2, `weekly:${weekKey}`),
    ...pickFromTier(WEEKLY_CHALLENGE_POOL, 'extreme', 1, `weekly:${weekKey}`),
  ];
}

export function getDailyResetCountdown(now: Date = new Date()): string {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const ms = Math.max(0, tomorrow.getTime() - now.getTime());
  const hours = Math.floor(ms / 3_600_000);
  const mins = Math.floor((ms % 3_600_000) / 60_000);
  return `${hours}h ${mins}m`;
}

export function getWeeklyResetCountdown(now: Date = new Date()): string {
  const day = now.getDay();
  const daysUntilNextMonday = day === 0 ? 1 : 8 - day;
  const nextMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilNextMonday);
  const ms = Math.max(0, nextMonday.getTime() - now.getTime());
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  return `${days}d ${hours}h`;
}
