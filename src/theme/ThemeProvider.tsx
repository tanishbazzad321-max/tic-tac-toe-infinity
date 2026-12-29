import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { DEFAULT_THEME_ID, THEMES } from './themes';
import { ThemeId, ThemeTokens } from './tokens';

export type AnimationIntensity = 'full' | 'subtle' | 'minimal';

interface ThemeContextValue {
  theme: ThemeTokens;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  reducedMotion: boolean;
  setReducedMotionOverride: (value: boolean | null) => void;
  animationIntensity: AnimationIntensity;
  setAnimationIntensity: (intensity: AnimationIntensity) => void;
  tiltEnabled: boolean;
  setTiltEnabled: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  initialThemeId?: ThemeId;
  initialReducedMotion?: boolean | null;
  initialAnimationIntensity?: AnimationIntensity;
  initialTiltEnabled?: boolean;
  onPersistTheme?: (id: ThemeId) => void;
  onPersistSettings?: (partial: {
    reducedMotionOverride?: boolean | null;
    animationIntensity?: AnimationIntensity;
    tiltEnabled?: boolean;
  }) => void;
  children: React.ReactNode;
}

export function ThemeProvider({
  initialThemeId = DEFAULT_THEME_ID,
  initialReducedMotion = null,
  initialAnimationIntensity = 'full',
  initialTiltEnabled = true,
  onPersistTheme,
  onPersistSettings,
  children,
}: ThemeProviderProps) {
  const [themeId, setThemeIdState] = useState<ThemeId>(
    THEMES[initialThemeId] ? initialThemeId : DEFAULT_THEME_ID
  );
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [reducedMotionOverride, setReducedMotionOverrideState] = useState<boolean | null>(
    initialReducedMotion
  );
  const [animationIntensity, setAnimationIntensityState] =
    useState<AnimationIntensity>(initialAnimationIntensity);
  const [tiltEnabled, setTiltEnabledState] = useState(initialTiltEnabled);

  useEffect(() => {
    setThemeIdState(THEMES[initialThemeId] ? initialThemeId : DEFAULT_THEME_ID);
  }, [initialThemeId]);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setSystemReducedMotion(Boolean(enabled));
      })
      .catch(() => undefined);

    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (enabled) => {
      setSystemReducedMotion(Boolean(enabled));
    });
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  const reducedMotion = reducedMotionOverride ?? systemReducedMotion;

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: THEMES[themeId] ?? THEMES[DEFAULT_THEME_ID],
      themeId,
      setThemeId: (id: ThemeId) => {
        setThemeIdState(id);
        onPersistTheme?.(id);
      },
      reducedMotion,
      setReducedMotionOverride: (val: boolean | null) => {
        setReducedMotionOverrideState(val);
        onPersistSettings?.({ reducedMotionOverride: val });
      },
      animationIntensity,
      setAnimationIntensity: (intensity: AnimationIntensity) => {
        setAnimationIntensityState(intensity);
        onPersistSettings?.({ animationIntensity: intensity });
      },
      tiltEnabled: tiltEnabled && !reducedMotion,
      setTiltEnabled: (enabled: boolean) => {
        setTiltEnabledState(enabled);
        onPersistSettings?.({ tiltEnabled: enabled });
      },
    }),
    [
      themeId,
      reducedMotion,
      animationIntensity,
      tiltEnabled,
      onPersistTheme,
      onPersistSettings,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
