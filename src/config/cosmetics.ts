import { ThemeId } from '@/theme/tokens';

export type BoardStyleId = 'frosted' | 'beveled' | 'minimal' | 'prism';
export type MarkStyleId = 'classic_glow' | 'sharp_crystal' | 'double_line' | 'rounded_pill' | 'prism_shard';
export type AvatarId = 'nova' | 'crystal' | 'orbit' | 'bolt' | 'prism' | 'crown' | 'infinity' | 'lotus';
export type FrameId = 'glass' | 'aurora' | 'gold_rim' | 'amoled_edge' | 'prism_halo';
export type SoundPackId = 'crystal' | 'synth' | 'arcade';
export type WinEffectId = 'sparkles' | 'aurora_burst' | 'zen_ring';

export interface CosmeticItem<T extends string = string> {
  id: T;
  name: string;
  description: string;
  category: 'themes' | 'boards' | 'marks' | 'avatars' | 'frames' | 'sounds' | 'effects';
  /** Free unlock requirement (never paid!). */
  unlockRule: string;
  defaultUnlocked?: boolean;
  minLevel?: number;
  requiredAchievement?: string;
}

export const THEME_COSMETICS: CosmeticItem<ThemeId>[] = [
  { id: 'light', name: 'Crystal Light', description: 'Airy daylight liquid glass', category: 'themes', unlockRule: 'Unlocked from start', defaultUnlocked: true },
  { id: 'dark', name: 'Obsidian Dark', description: 'Deep aurora slate glass', category: 'themes', unlockRule: 'Unlocked from start', defaultUnlocked: true },
  { id: 'amoled', name: 'Dark AMOLED', description: 'True #000000 OLED battery-saver glass', category: 'themes', unlockRule: 'Unlocked from start', defaultUnlocked: true },
  { id: 'ocean', name: 'Ocean Breeze', description: 'Coastal aqua & pearl glass', category: 'themes', unlockRule: 'Unlocked from start', defaultUnlocked: true },
  { id: 'sunset', name: 'Sunset Prism', description: 'Warm twilight rose-amber glass', category: 'themes', unlockRule: 'Unlocked from start', defaultUnlocked: true },
  { id: 'emerald', name: 'Emerald Gold', description: 'Jewel emerald & champagne gold glass', category: 'themes', unlockRule: 'Reach Level 2 or Win 3 matches', defaultUnlocked: true },
];

export const BOARD_COSMETICS: CosmeticItem<BoardStyleId>[] = [
  { id: 'frosted', name: 'Liquid Frost', description: 'Translucent specular glass tray', category: 'boards', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'beveled', name: 'Prism Bevel', description: 'Deeply chamfered tactile tiles', category: 'boards', unlockRule: 'Play 3 matches', requiredAchievement: 'first_steps' },
  { id: 'minimal', name: 'Pure Hairline', description: 'Ultra-clean floating grid lines', category: 'boards', unlockRule: 'Reach Level 2', minLevel: 2 },
  { id: 'prism', name: 'Aurora Lattice', description: 'High-sheen luminous double rims', category: 'boards', unlockRule: 'Win on 5×5 or 7×7', requiredAchievement: 'big_board' },
];

export const MARK_COSMETICS: CosmeticItem<MarkStyleId>[] = [
  { id: 'classic_glow', name: 'Luminous Glass', description: 'Smooth rounded glow strokes', category: 'marks', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'sharp_crystal', name: 'Cut Crystal', description: 'Precision faceted geometric marks', category: 'marks', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'double_line', name: 'Neon Twin', description: 'Layered hollow twin-stroke glow', category: 'marks', unlockRule: 'Reach Level 2', minLevel: 2 },
  { id: 'rounded_pill', name: 'Soft Capsule', description: 'Bold playful pill silhouettes', category: 'marks', unlockRule: 'Win 3 matches', requiredAchievement: 'hat_trick' },
  { id: 'prism_shard', name: 'Infinity Shard', description: 'Starburst faceted diamond marks', category: 'marks', unlockRule: 'Beat Hard AI', requiredAchievement: 'ai_slayer' },
];

export const AVATAR_COSMETICS: CosmeticItem<AvatarId>[] = [
  { id: 'infinity', name: 'Infinity Loop', description: 'Iconic ribbon emblem', category: 'avatars', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'nova', name: 'Nova Star', description: 'Luminous four-point flare', category: 'avatars', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'crystal', name: 'Frost Gem', description: 'Faceted diamond prism', category: 'avatars', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'orbit', name: 'Orbital Ring', description: 'Balanced planetary rings', category: 'avatars', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'bolt', name: 'Spark Pulse', description: 'Swift tactical lightning', category: 'avatars', unlockRule: 'Win a streak of 3', requiredAchievement: 'hat_trick' },
  { id: 'prism', name: 'Hex Prism', description: 'Refractive crystal hexagon', category: 'avatars', unlockRule: 'Reach Level 3', minLevel: 3 },
  { id: 'lotus', name: 'Zen Lotus', description: 'Calm master strategist', category: 'avatars', unlockRule: 'Win an Infinite match', requiredAchievement: 'fade_master' },
  { id: 'crown', name: 'Grand Crown', description: 'Unbeatable tactician crest', category: 'avatars', unlockRule: 'Beat Hard AI', requiredAchievement: 'ai_slayer' },
];

export const FRAME_COSMETICS: CosmeticItem<FrameId>[] = [
  { id: 'glass', name: 'Clear Rim', description: 'Subtle frosted glass border', category: 'frames', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'amoled_edge', name: 'Razor Edge', description: 'Crisp high-contrast hairline', category: 'frames', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'aurora', name: 'Aurora Halo', description: 'Cyan-to-violet gradient ring', category: 'frames', unlockRule: 'Reach Level 2', minLevel: 2 },
  { id: 'gold_rim', name: 'Champagne Gold', description: 'Warm metallic glass halo', category: 'frames', unlockRule: 'Reach Level 4', minLevel: 4 },
  { id: 'prism_halo', name: 'Prismatic Crest', description: 'Iridescent collector ring', category: 'frames', unlockRule: 'Unlock 5 achievements', requiredAchievement: 'collector' },
];

export const SOUND_COSMETICS: CosmeticItem<SoundPackId>[] = [
  { id: 'crystal', name: 'Crystal Glass', description: 'Pure resonant chime & marimba tones', category: 'sounds', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'synth', name: 'Soft Synth', description: 'Warm ambient triangle plucks', category: 'sounds', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'arcade', name: 'Arcade Pulse', description: 'Crisp retro-modern harmonic blips', category: 'sounds', unlockRule: 'Play 5 matches', requiredAchievement: 'regular' },
];

export const WIN_EFFECT_COSMETICS: CosmeticItem<WinEffectId>[] = [
  { id: 'sparkles', name: 'Crystal Dust', description: 'Floating glass refraction sparkles', category: 'effects', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'aurora_burst', name: 'Aurora Burst', description: 'Radiant multi-color energy wave', category: 'effects', unlockRule: 'Reach Level 2', minLevel: 2 },
  { id: 'zen_ring', name: 'Echo Rings', description: 'Expanding translucent shockwaves', category: 'effects', unlockRule: 'Win on 7×7', requiredAchievement: 'grand_grid' },
];

export const ALL_COSMETICS_BY_CATEGORY = {
  themes: THEME_COSMETICS,
  boards: BOARD_COSMETICS,
  marks: MARK_COSMETICS,
  avatars: AVATAR_COSMETICS,
  frames: FRAME_COSMETICS,
  sounds: SOUND_COSMETICS,
  effects: WIN_EFFECT_COSMETICS,
} as const;
