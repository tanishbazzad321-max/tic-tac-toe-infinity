export type ChallengeCadence = 'daily' | 'weekly';

export interface ChallengeTemplate {
  id: string;
  cadence: ChallengeCadence;
  title: string;
  description: string;
  target: number;
  xpReward: number;
  metric:
    | 'matchesPlayed'
    | 'wins'
    | 'infiniteMatches'
    | 'aiWins'
    | 'bigBoardMatches'
    | 'classicWins'
    | 'fadesTriggered';
}

export const DAILY_CHALLENGE_POOL: ChallengeTemplate[] = [
  {
    id: 'daily_play_2',
    cadence: 'daily',
    title: 'Warm-Up Glass',
    description: 'Complete 2 matches today',
    target: 2,
    xpReward: 55,
    metric: 'matchesPlayed',
  },
  {
    id: 'daily_win_1',
    cadence: 'daily',
    title: 'Clean Victory',
    description: 'Win 1 match in any mode',
    target: 1,
    xpReward: 65,
    metric: 'wins',
  },
  {
    id: 'daily_inf_2',
    cadence: 'daily',
    title: 'Infinite Explorer',
    description: 'Play 2 Infinite Mode matches',
    target: 2,
    xpReward: 70,
    metric: 'infiniteMatches',
  },
  {
    id: 'daily_ai_1',
    cadence: 'daily',
    title: 'Outsmart the Core',
    description: 'Beat AI at any difficulty',
    target: 1,
    xpReward: 80,
    metric: 'aiWins',
  },
  {
    id: 'daily_fades_6',
    cadence: 'daily',
    title: 'Fade Rhythm',
    description: 'Trigger 6 mark fades today',
    target: 6,
    xpReward: 60,
    metric: 'fadesTriggered',
  },
  {
    id: 'daily_big_1',
    cadence: 'daily',
    title: 'Go Bigger',
    description: 'Play a 5×5 or 7×7 match',
    target: 1,
    xpReward: 70,
    metric: 'bigBoardMatches',
  },
];

export const WEEKLY_CHALLENGE_POOL: ChallengeTemplate[] = [
  {
    id: 'weekly_play_10',
    cadence: 'weekly',
    title: 'Dedicated Tactician',
    description: 'Complete 10 matches this week',
    target: 10,
    xpReward: 200,
    metric: 'matchesPlayed',
  },
  {
    id: 'weekly_win_5',
    cadence: 'weekly',
    title: 'Winning Momentum',
    description: 'Win 5 matches this week',
    target: 5,
    xpReward: 220,
    metric: 'wins',
  },
  {
    id: 'weekly_inf_6',
    cadence: 'weekly',
    title: 'Master of Fade',
    description: 'Play 6 Infinite Mode matches',
    target: 6,
    xpReward: 210,
    metric: 'infiniteMatches',
  },
  {
    id: 'weekly_ai_4',
    cadence: 'weekly',
    title: 'Algorithm Hunter',
    description: 'Defeat the AI 4 times',
    target: 4,
    xpReward: 250,
    metric: 'aiWins',
  },
  {
    id: 'weekly_classic_3',
    cadence: 'weekly',
    title: 'Timeless Trio',
    description: 'Win 3 Classic 3×3 matches',
    target: 3,
    xpReward: 180,
    metric: 'classicWins',
  },
];
