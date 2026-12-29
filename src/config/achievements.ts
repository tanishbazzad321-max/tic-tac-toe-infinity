export type AchievementCategory = 'gameplay' | 'infinite' | 'ai' | 'collection';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  target: number;
  xpReward: number;
  icon: string;
  metric:
    | 'totalMatches'
    | 'totalWins'
    | 'infiniteWins'
    | 'bestStreak'
    | 'bigBoardWins'
    | 'grid7Wins'
    | 'aiMediumWins'
    | 'aiHardWins'
    | 'classicWins'
    | 'fadesTriggered'
    | 'draws'
    | 'achievementsUnlocked';
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_steps',
    title: 'First Leap',
    description: 'Complete 3 matches in any mode',
    category: 'gameplay',
    target: 3,
    xpReward: 60,
    icon: 'sparkles-outline',
    metric: 'totalMatches',
  },
  {
    id: 'regular',
    title: 'Glass Regular',
    description: 'Complete 5 matches offline or online',
    category: 'gameplay',
    target: 5,
    xpReward: 90,
    icon: 'flame-outline',
    metric: 'totalMatches',
  },
  {
    id: 'classic_purist',
    title: 'Classic Tactician',
    description: 'Win 3 Classic 3×3 matches',
    category: 'gameplay',
    target: 3,
    xpReward: 100,
    icon: 'grid-outline',
    metric: 'classicWins',
  },
  {
    id: 'hat_trick',
    title: 'Unstoppable Flow',
    description: 'Reach a 3-game win streak',
    category: 'gameplay',
    target: 3,
    xpReward: 120,
    icon: 'trophy-outline',
    metric: 'bestStreak',
  },
  {
    id: 'fade_master',
    title: 'Fade Master',
    description: 'Win your first Infinite Mode match',
    category: 'infinite',
    target: 1,
    xpReward: 80,
    icon: 'infinite-outline',
    metric: 'infiniteWins',
  },
  {
    id: 'echo_strategist',
    title: 'Vanishing Act',
    description: 'Trigger 15 mark fades in Infinite Mode',
    category: 'infinite',
    target: 15,
    xpReward: 110,
    icon: 'prism-outline',
    metric: 'fadesTriggered',
  },
  {
    id: 'big_board',
    title: 'Grand Architect',
    description: 'Win a match on a 5×5 or 7×7 board',
    category: 'infinite',
    target: 1,
    xpReward: 120,
    icon: 'apps-outline',
    metric: 'bigBoardWins',
  },
  {
    id: 'grand_grid',
    title: '7×7 Sovereign',
    description: 'Win a match on the massive 7×7 board',
    category: 'infinite',
    target: 1,
    xpReward: 160,
    icon: 'diamond-outline',
    metric: 'grid7Wins',
  },
  {
    id: 'ai_challenger',
    title: 'Silicon Duelist',
    description: 'Defeat the Medium AI twice',
    category: 'ai',
    target: 2,
    xpReward: 130,
    icon: 'hardware-chip-outline',
    metric: 'aiMediumWins',
  },
  {
    id: 'ai_slayer',
    title: 'Defy the Algorithm',
    description: 'Defeat the Hard AI in Infinite Mode',
    category: 'ai',
    target: 1,
    xpReward: 250,
    icon: 'shield-checkmark-outline',
    metric: 'aiHardWins',
  },
  {
    id: 'stalemate_sage',
    title: 'Evenly Matched',
    description: 'Earn 2 draws against tough opponents',
    category: 'gameplay',
    target: 2,
    xpReward: 80,
    icon: 'git-compare-outline',
    metric: 'draws',
  },
  {
    id: 'collector',
    title: 'Curator of Glass',
    description: 'Unlock 5 total achievements',
    category: 'collection',
    target: 5,
    xpReward: 200,
    icon: 'ribbon-outline',
    metric: 'achievementsUnlocked',
  },
];
