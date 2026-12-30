export type ChallengeCadence = 'daily' | 'weekly';
export type ChallengeTier = 'low' | 'medium' | 'high' | 'extreme';

export interface ChallengeTemplate {
  id: string;
  cadence: ChallengeCadence;
  tier: ChallengeTier;
  title: string;
  description: string;
  target: number;
  xpReward: number;
  coinReward: number;
  metric:
    | 'matchesPlayed'
    | 'wins'
    | 'infiniteMatches'
    | 'aiWins'
    | 'aiMediumWins'
    | 'aiHardWins'
    | 'aiHard7Wins'
    | 'bigBoardMatches'
    | 'grid7Matches'
    | 'classicWins'
    | 'fadesTriggered';
}

export const DAILY_CHALLENGE_POOL: ChallengeTemplate[] = [
  // Low (quick daily starter)
  {
    id: 'daily_play_3',
    cadence: 'daily',
    tier: 'low',
    title: 'Daily Warm-Up',
    description: 'Complete 3 matches today',
    target: 3,
    xpReward: 65,
    coinReward: 50,
    metric: 'matchesPlayed',
  },
  {
    id: 'daily_win_2',
    cadence: 'daily',
    tier: 'low',
    title: 'Double Win',
    description: 'Win 2 matches in any mode today',
    target: 2,
    xpReward: 80,
    coinReward: 65,
    metric: 'wins',
  },
  // Medium (earn strong daily coins)
  {
    id: 'daily_med_3',
    cadence: 'daily',
    tier: 'medium',
    title: 'Medium Coin Run',
    description: 'Beat Medium AI 3 times today',
    target: 3,
    xpReward: 120,
    coinReward: 120,
    metric: 'aiMediumWins',
  },
  {
    id: 'daily_inf_5',
    cadence: 'daily',
    tier: 'medium',
    title: 'Fade Specialist',
    description: 'Play 5 Infinite Mode matches today',
    target: 5,
    xpReward: 110,
    coinReward: 100,
    metric: 'infiniteMatches',
  },
  {
    id: 'daily_fades_25',
    cadence: 'daily',
    tier: 'medium',
    title: 'Dissolve Marathon',
    description: 'Trigger 25 mark fades today',
    target: 25,
    xpReward: 115,
    coinReward: 110,
    metric: 'fadesTriggered',
  },
  {
    id: 'daily_big_4',
    cadence: 'daily',
    tier: 'medium',
    title: 'Big Grid Shift',
    description: 'Play 4 matches on 5×5 or 7×7 today',
    target: 4,
    xpReward: 125,
    coinReward: 120,
    metric: 'bigBoardMatches',
  },
  // High (tough single-day challenge)
  {
    id: 'daily_hard_2',
    cadence: 'daily',
    tier: 'high',
    title: 'Hard AI Bounty',
    description: 'Defeat Hard AI 2 times today',
    target: 2,
    xpReward: 190,
    coinReward: 200,
    metric: 'aiHardWins',
  },
  {
    id: 'daily_hard7_1',
    cadence: 'daily',
    tier: 'high',
    title: '7×7 Boss Trial',
    description: 'Win 1 match on 7×7 vs Hard AI today',
    target: 1,
    xpReward: 220,
    coinReward: 240,
    metric: 'aiHard7Wins',
  },
];

export const WEEKLY_CHALLENGE_POOL: ChallengeTemplate[] = [
  // Multi-day Medium grinds
  {
    id: 'weekly_play_30',
    cadence: 'weekly',
    tier: 'medium',
    title: 'Iron Schedule',
    description: 'Complete 30 matches across the week',
    target: 30,
    xpReward: 380,
    coinReward: 360,
    metric: 'matchesPlayed',
  },
  {
    id: 'weekly_win_20',
    cadence: 'weekly',
    tier: 'medium',
    title: 'Weekly Victory Road',
    description: 'Win 20 matches this week',
    target: 20,
    xpReward: 420,
    coinReward: 420,
    metric: 'wins',
  },
  // High week-long commitments
  {
    id: 'weekly_med_15',
    cadence: 'weekly',
    tier: 'high',
    title: 'Medium Mastery Week',
    description: 'Beat Medium AI 15 times this week',
    target: 15,
    xpReward: 520,
    coinReward: 550,
    metric: 'aiMediumWins',
  },
  {
    id: 'weekly_fades_200',
    cadence: 'weekly',
    tier: 'high',
    title: 'Fade Storm',
    description: 'Trigger 200 mark fades this week',
    target: 200,
    xpReward: 500,
    coinReward: 500,
    metric: 'fadesTriggered',
  },
  {
    id: 'weekly_grid7_20',
    cadence: 'weekly',
    tier: 'high',
    title: '7×7 Endurance',
    description: 'Play 20 matches on the 7×7 board this week',
    target: 20,
    xpReward: 560,
    coinReward: 600,
    metric: 'grid7Matches',
  },
  // Extreme week-long endgame challenges!
  {
    id: 'weekly_hard_15',
    cadence: 'weekly',
    tier: 'extreme',
    title: 'Algorithm Siege',
    description: 'Defeat Hard AI 15 times before weekly reset',
    target: 15,
    xpReward: 950,
    coinReward: 1100,
    metric: 'aiHardWins',
  },
  {
    id: 'weekly_hard7_10',
    cadence: 'weekly',
    tier: 'extreme',
    title: 'Grandmaster Trial (7×7)',
    description: 'Win 10 times on 7×7 vs Hard AI this week',
    target: 10,
    xpReward: 1200,
    coinReward: 1400,
    metric: 'aiHard7Wins',
  },
];
