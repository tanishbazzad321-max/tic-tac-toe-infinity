export type ThemeId = 'light' | 'dark' | 'amoled' | 'ocean' | 'sunset' | 'emerald';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  isAmoled: boolean;
  /** Preview swatch dots shown in Theme Selector & Cosmetics. */
  swatches: [string, string, string];
  /** Background linear gradient stops. */
  backdropGradient: [string, string, string];
  /** Soft floating aurora orb colors rendered behind glass layers. */
  backdropMesh: [string, string, string, string];
  /** Translucent tint for glass cards, headers, sheets. */
  glassSurface: string;
  /** Elevated glass tint for hero cards and active pills. */
  glassSurfaceElevated: string;
  /** Recessed/beveled surface for empty board tiles and inputs. */
  glassTile: string;
  /** Outer 1px specular rim border. */
  glassBorder: string;
  /** Bright top-left inner highlight simulating physical glass thickness. */
  glassHighlight: string;
  /** Color-tinted ambient shadow (never harsh pure black on light themes). */
  glassShadow: string;
  /** expo-blur intensity level. */
  blurIntensity: number;
  /** expo-blur tint mode. */
  blurTint: 'light' | 'dark';
  /** Solid approximate surface color used for WCAG contrast testing & fallbacks. */
  effectiveSurfaceHex: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentX: string;
  accentXSoft: string;
  accentO: string;
  accentOSoft: string;
  accentPrimary: string;
  accentPrimaryText: string;
  winGlow: string;
  fadeWarning: string;
  fadeWarningBg: string;
  success: string;
  danger: string;
  overlayScrim: string;
  statusBarStyle: 'light' | 'dark';
}

function hexToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const cleaned = hex.replace('#', '');
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return 0.2126 * hexToLinear(r) + 0.7152 * hexToLinear(g) + 0.0722 * hexToLinear(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
