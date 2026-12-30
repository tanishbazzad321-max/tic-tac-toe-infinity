import { ThemeId } from '@/theme/tokens';

export type BoardStyleId = 'frosted' | 'beveled' | 'minimal' | 'prism';
export type MarkStyleId = 'classic_glow' | 'sharp_crystal' | 'double_line' | 'rounded_pill' | 'prism_shard';
export type AvatarId = 'nova' | 'crystal' | 'orbit' | 'bolt' | 'prism' | 'crown' | 'infinity' | 'lotus';
export type FrameId = 'glass' | 'aurora' | 'gold_rim' | 'amoled_edge' | 'prism_halo';
export type SoundPackId = 'crystal' | 'synth' | 'arcade';
export type WinEffectId = 'sparkles' | 'aurora_burst' | 'zen_ring';
export type RarityTier = 'standard' | 'rare' | 'epic' | 'legendary';

export interface CosmeticItem<T extends string = string> {
  id: T;
  name: string;
  description: string;
  category: 'themes' | 'boards' | 'marks' | 'avatars' | 'frames' | 'sounds' | 'effects';
  rarity: RarityTier;
  /** Free unlock requirement (never real money!). */
  unlockRule: string;
  /** Optional free in-game Infinity Coin price so players can unlock via grinding coins OR achievement! */
  coinPrice?: number;
  defaultUnlocked?: boolean;
  minLevel?: number;
  requiredAchievement?: string;
}

export const THEME_COSMETICS: CosmeticItem<ThemeId>[] = [
  { id: 'light', name: 'Crystal Light', description: 'Alabaster daylight & cobalt slate glass', category: 'themes', rarity: 'standard', unlockRule: 'Included free', defaultUnlocked: true },
  { id: 'dark', name: 'Obsidian Dark', description: 'Carbon slate & precision steel glass', category: 'themes', rarity: 'standard', unlockRule: 'Included free', defaultUnlocked: true },
  { id: 'amoled', name: 'Dark AMOLED', description: 'Pure #000000 OLED razor-edge glass', category: 'themes', rarity: 'rare', unlockRule: 'Included free', defaultUnlocked: true },
  { id: 'ocean', name: 'Nordic Fjord', description: 'Coastal slate stone & seafoam crystal', category: 'themes', rarity: 'rare', unlockRule: 'Included free', defaultUnlocked: true },
  { id: 'sunset', name: 'Warm Dusk', description: 'Espresso plum & satin brass amber', category: 'themes', rarity: 'epic', unlockRule: 'Included free', defaultUnlocked: true },
  { id: 'emerald', name: 'Emerald Reserve', description: 'Pine marble obsidian & brushed gold', category: 'themes', rarity: 'legendary', unlockRule: 'Included free', defaultUnlocked: true },
];

export const BOARD_COSMETICS: CosmeticItem<BoardStyleId>[] = [
  { id: 'frosted', name: 'Liquid Frost', description: 'Balanced architectural frosted tray', category: 'boards', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'beveled', name: 'Prism Bevel', description: 'Deep chamfered machined tile rims', category: 'boards', rarity: 'rare', unlockRule: 'Play 3 matches or 150 Coins', coinPrice: 150, requiredAchievement: 'first_steps' },
  { id: 'minimal', name: 'Pure Hairline', description: 'Ultra-clean floating grid architecture', category: 'boards', rarity: 'rare', unlockRule: 'Reach Level 2 or 200 Coins', coinPrice: 200, minLevel: 2 },
  { id: 'prism', name: 'Reserve Lattice', description: 'High-contrast double specular rims', category: 'boards', rarity: 'epic', unlockRule: 'Win on 5×5/7×7 or 450 Coins', coinPrice: 450, requiredAchievement: 'big_board' },
];

export const MARK_COSMETICS: CosmeticItem<MarkStyleId>[] = [
  { id: 'classic_glow', name: 'Satin Glass', description: 'Clean rounded architectural strokes', category: 'marks', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'sharp_crystal', name: 'Cut Crystal', description: 'Precision faceted geometric edges', category: 'marks', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'double_line', name: 'Twin Filament', description: 'Hollow layered dual-stroke contour', category: 'marks', rarity: 'rare', unlockRule: 'Reach Level 2 or 180 Coins', coinPrice: 180, minLevel: 2 },
  { id: 'rounded_pill', name: 'Heavy Capsule', description: 'Bold tactile monolithic silhouettes', category: 'marks', rarity: 'rare', unlockRule: '3-win streak or 260 Coins', coinPrice: 260, requiredAchievement: 'hat_trick' },
  { id: 'prism_shard', name: 'Infinity Shard', description: 'Faceted diamond starburst geometry', category: 'marks', rarity: 'legendary', unlockRule: 'Beat Hard AI or 850 Coins', coinPrice: 850, requiredAchievement: 'ai_slayer' },
];

export const AVATAR_COSMETICS: CosmeticItem<AvatarId>[] = [
  { id: 'infinity', name: 'Infinity Loop', description: 'Signature endless emblem', category: 'avatars', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'nova', name: 'Nova Star', description: 'Crisp four-point beacon', category: 'avatars', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'crystal', name: 'Frost Gem', description: 'Cut solitaire diamond', category: 'avatars', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'orbit', name: 'Orbital Ring', description: 'Balanced celestial ring', category: 'avatars', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'bolt', name: 'Spark Pulse', description: 'Swift strike emblem', category: 'avatars', rarity: 'rare', unlockRule: '3-win streak or 160 Coins', coinPrice: 160, requiredAchievement: 'hat_trick' },
  { id: 'prism', name: 'Hex Prism', description: 'Refractive hexagonal seal', category: 'avatars', rarity: 'rare', unlockRule: 'Reach Level 3 or 280 Coins', coinPrice: 280, minLevel: 3 },
  { id: 'lotus', name: 'Zen Lotus', description: 'Calm tactical master crest', category: 'avatars', rarity: 'epic', unlockRule: 'Infinite win or 360 Coins', coinPrice: 360, requiredAchievement: 'fade_master' },
  { id: 'crown', name: 'Sovereign Crest', description: 'Reserved for apex tacticians', category: 'avatars', rarity: 'legendary', unlockRule: 'Beat Hard AI or 1,200 Coins', coinPrice: 1200, requiredAchievement: 'ai_slayer' },
];

export const FRAME_COSMETICS: CosmeticItem<FrameId>[] = [
  { id: 'glass', name: 'Clear Rim', description: 'Minimal frosted hairline ring', category: 'frames', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'amoled_edge', name: 'Razor Edge', description: 'High-contrast titanium ring', category: 'frames', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'aurora', name: 'Cobalt Arc', description: 'Crisp blue-to-indigo gradient bezel', category: 'frames', rarity: 'rare', unlockRule: 'Reach Level 2 or 220 Coins', coinPrice: 220, minLevel: 2 },
  { id: 'gold_rim', name: 'Brushed Gold', description: 'Warm watchmaker metallic bezel', category: 'frames', rarity: 'epic', unlockRule: 'Reach Level 5 or 600 Coins', coinPrice: 600, minLevel: 5 },
  { id: 'prism_halo', name: 'Grandmaster Halo', description: 'Collector championship bezel', category: 'frames', rarity: 'legendary', unlockRule: '10 badges or 1,500 Coins', coinPrice: 1500, requiredAchievement: 'collector_10' },
];

export const SOUND_COSMETICS: CosmeticItem<SoundPackId>[] = [
  { id: 'crystal', name: 'Crystal Glass', description: 'Pure resonant chime & marimba tones', category: 'sounds', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'synth', name: 'Soft Synth', description: 'Warm ambient triangle plucks', category: 'sounds', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'arcade', name: 'Arcade Pulse', description: 'Crisp retro-modern harmonic blips', category: 'sounds', rarity: 'rare', unlockRule: 'Play 5 matches or 140 Coins', coinPrice: 140, requiredAchievement: 'regular' },
];

export const WIN_EFFECT_COSMETICS: CosmeticItem<WinEffectId>[] = [
  { id: 'sparkles', name: 'Crystal Dust', description: 'Precision luminous refraction burst', category: 'effects', rarity: 'standard', unlockRule: 'Default', defaultUnlocked: true },
  { id: 'aurora_burst', name: 'Gold Radiance', description: 'High-energy champagne celebration wave', category: 'effects', rarity: 'epic', unlockRule: 'Reach Level 3 or 400 Coins', coinPrice: 400, minLevel: 3 },
  { id: 'zen_ring', name: 'Echo Rings', description: 'Expanding architectural shockwaves', category: 'effects', rarity: 'legendary', unlockRule: 'Win on 7×7 or 750 Coins', coinPrice: 750, requiredAchievement: 'grand_grid' },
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
