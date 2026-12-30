import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setHapticsEnabled } from '@/audio/haptics';
import { soundManager } from '@/audio/soundManager';
import {
  AvatarId,
  BoardStyleId,
  CosmeticItem,
  FrameId,
  MarkStyleId,
  SoundPackId,
  WinEffectId,
} from '@/config/cosmetics';
import { LocaleCode } from '@/config/i18n';
import { AnimationIntensity, ThemeProvider } from '@/theme/ThemeProvider';
import { ThemeId } from '@/theme/tokens';
import { exportSaveCode, importSaveCode } from './backupCodec';
import { kvStore, readJson, writeJson } from './mmkv';
import {
  claimChallengeReward,
  createDefaultSaveData,
  ensureCurrentBuckets,
  normalizeSaveData,
  ProgressionOutcome,
  purchaseCosmeticWithCoins,
  recordCompletedMatch,
} from './progression';
import { GameDefaults, MatchCompletionInput, SaveDataV1 } from './types';

const SAVE_KEY = 'ttti.save.v1';

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'info' | 'success' | 'reward' | 'warning';
}

interface AppStateContextValue {
  save: SaveDataV1;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  markIntroSeen: () => void;
  updateProfile: (partial: { nickname?: string; avatarId?: AvatarId; frameId?: FrameId }) => void;
  updateEquipped: (partial: {
    themeId?: ThemeId;
    boardStyle?: BoardStyleId;
    markStyle?: MarkStyleId;
    soundPack?: SoundPackId;
    winEffect?: WinEffectId;
  }) => void;
  updateSettings: (partial: {
    soundEnabled?: boolean;
    hapticsEnabled?: boolean;
    tiltEnabled?: boolean;
    animationIntensity?: AnimationIntensity;
    reducedMotionOverride?: boolean | null;
    locale?: LocaleCode;
    defaults?: Partial<GameDefaults>;
  }) => void;
  completeMatch: (input: MatchCompletionInput) => ProgressionOutcome;
  claimChallenge: (cadence: 'daily' | 'weekly', challengeId: string) => { xp: number; coins: number };
  buyCosmetic: (item: CosmeticItem) => { ok: true } | { ok: false; error: string };
  exportCode: () => string;
  importCode: (code: string) => { ok: true } | { ok: false; error: string };
  resetAllData: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function loadInitialSave(): SaveDataV1 {
  const existing = readJson<SaveDataV1>(SAVE_KEY);
  if (existing && existing.schemaVersion === 1 && existing.profile && existing.stats) {
    return ensureCurrentBuckets(normalizeSaveData(existing));
  }
  const fresh = createDefaultSaveData();
  writeJson(SAVE_KEY, fresh);
  return fresh;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [save, setSave] = useState<SaveDataV1>(() => loadInitialSave());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const persist = useCallback((updater: (prev: SaveDataV1) => SaveDataV1) => {
    setSave((prev) => {
      const next = updater(prev);
      writeJson(SAVE_KEY, next);
      return next;
    });
  }, []);

  useEffect(() => {
    soundManager.init();
  }, []);

  useEffect(() => {
    soundManager.setEnabled(save.settings.soundEnabled);
    soundManager.setPack(save.equipped.soundPack);
  }, [save.settings.soundEnabled, save.equipped.soundPack]);

  useEffect(() => {
    setHapticsEnabled(save.settings.hapticsEnabled);
  }, [save.settings.hapticsEnabled]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      setTimeout(() => dismissToast(id), 3400);
    },
    [dismissToast]
  );

  const markIntroSeen = useCallback(() => {
    persist((prev) => ({ ...prev, hasSeenIntro: true }));
  }, [persist]);

  const updateProfile = useCallback(
    (partial: { nickname?: string; avatarId?: AvatarId; frameId?: FrameId }) => {
      persist((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...partial,
          nickname:
            partial.nickname !== undefined
              ? partial.nickname.trim().slice(0, 18) || 'Player'
              : prev.profile.nickname,
        },
      }));
    },
    [persist]
  );

  const updateEquipped = useCallback(
    (partial: {
      themeId?: ThemeId;
      boardStyle?: BoardStyleId;
      markStyle?: MarkStyleId;
      soundPack?: SoundPackId;
      winEffect?: WinEffectId;
    }) => {
      persist((prev) => ({ ...prev, equipped: { ...prev.equipped, ...partial } }));
    },
    [persist]
  );

  const updateSettings = useCallback(
    (partial: {
      soundEnabled?: boolean;
      hapticsEnabled?: boolean;
      tiltEnabled?: boolean;
      animationIntensity?: AnimationIntensity;
      reducedMotionOverride?: boolean | null;
      locale?: LocaleCode;
      defaults?: Partial<GameDefaults>;
    }) => {
      persist((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
          defaults: partial.defaults
            ? { ...prev.settings.defaults, ...partial.defaults }
            : prev.settings.defaults,
        },
      }));
    },
    [persist]
  );

  const completeMatch = useCallback(
    (input: MatchCompletionInput): ProgressionOutcome => {
      let result: ProgressionOutcome = {
        save,
        xpEarned: 0,
        coinsEarned: 0,
        stakeDelta: 0,
        newlyUnlocked: [],
        leveledUpTo: null,
      };
      setSave((prev) => {
        result = recordCompletedMatch(prev, input);
        writeJson(SAVE_KEY, result.save);
        return result.save;
      });
      if (result.newlyUnlocked.length > 0) {
        soundManager.play('unlock');
        const ach = result.newlyUnlocked[result.newlyUnlocked.length - 1];
        pushToast({
          title: `Badge: ${ach.title}`,
          subtitle: `+${ach.xpReward} XP · +${ach.coinReward} Coins`,
          tone: 'reward',
        });
      } else if (result.leveledUpTo !== null) {
        pushToast({
          title: `Level ${result.leveledUpTo} Reached!`,
          subtitle: 'Check Vault for new unlocked gear.',
          tone: 'success',
        });
      }
      return result;
    },
    [pushToast, save]
  );

  const claimChallenge = useCallback(
    (cadence: 'daily' | 'weekly', challengeId: string): { xp: number; coins: number } => {
      let xp = 0;
      let coins = 0;
      let leveledUpTo: number | null = null;
      setSave((prev) => {
        const res = claimChallengeReward(prev, cadence, challengeId);
        xp = res.claimedXp;
        coins = res.claimedCoins;
        leveledUpTo = res.leveledUpTo;
        if (xp > 0 || coins > 0) writeJson(SAVE_KEY, res.save);
        return res.save;
      });
      if (xp > 0 || coins > 0) {
        soundManager.play('unlock');
        pushToast({
          title: `Claimed +${coins} Coins & +${xp} XP`,
          subtitle: leveledUpTo ? `Level ${leveledUpTo} reached!` : 'Spend coins in the Vault or Stake Rooms!',
          tone: 'reward',
        });
      }
      return { xp, coins };
    },
    [pushToast]
  );

  const buyCosmetic = useCallback(
    (item: CosmeticItem): { ok: true } | { ok: false; error: string } => {
      let outcome: { ok: true } | { ok: false; error: string } = { ok: false, error: 'Unavailable' };
      setSave((prev) => {
        const res = purchaseCosmeticWithCoins(prev, item);
        if (!res.ok) {
          outcome = res;
          return prev;
        }
        writeJson(SAVE_KEY, res.save);
        outcome = { ok: true };
        return res.save;
      });
      if (outcome.ok) {
        soundManager.play('unlock');
        pushToast({
          title: `Unlocked ${item.name}`,
          subtitle: `Equipped from the Vault · ${item.rarity.toUpperCase()}`,
          tone: 'success',
        });
      }
      return outcome;
    },
    [pushToast]
  );

  const exportCode = useCallback(() => exportSaveCode(save), [save]);

  const importCode = useCallback(
    (code: string): { ok: true } | { ok: false; error: string } => {
      const res = importSaveCode(code);
      if (!res.ok) return res;
      const hydrated = ensureCurrentBuckets(normalizeSaveData(res.data));
      writeJson(SAVE_KEY, hydrated);
      setSave(hydrated);
      pushToast({ title: 'Save Restored', subtitle: `Welcome back, ${hydrated.profile.nickname}!`, tone: 'success' });
      return { ok: true };
    },
    [pushToast]
  );

  const resetAllData = useCallback(() => {
    kvStore.delete(SAVE_KEY);
    const fresh = createDefaultSaveData();
    fresh.hasSeenIntro = true;
    writeJson(SAVE_KEY, fresh);
    setSave(fresh);
    pushToast({ title: 'All Data Reset', subtitle: 'Fresh profile with 150 starter Coins.', tone: 'info' });
  }, [pushToast]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      save,
      toasts,
      pushToast,
      dismissToast,
      markIntroSeen,
      updateProfile,
      updateEquipped,
      updateSettings,
      completeMatch,
      claimChallenge,
      buyCosmetic,
      exportCode,
      importCode,
      resetAllData,
    }),
    [save, toasts, pushToast, dismissToast, markIntroSeen, updateProfile, updateEquipped, updateSettings, completeMatch, claimChallenge, buyCosmetic, exportCode, importCode, resetAllData]
  );

  return (
    <AppStateContext.Provider value={value}>
      <ThemeProvider
        initialThemeId={save.equipped.themeId}
        initialReducedMotion={save.settings.reducedMotionOverride}
        initialAnimationIntensity={save.settings.animationIntensity}
        initialTiltEnabled={save.settings.tiltEnabled}
        onPersistTheme={(id) => updateEquipped({ themeId: id })}
        onPersistSettings={(partial) => updateSettings(partial)}
      >
        {children}
      </ThemeProvider>
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
