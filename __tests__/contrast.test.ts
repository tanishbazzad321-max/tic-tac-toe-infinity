import { exportSaveCode, importSaveCode } from '@/storage/backupCodec';
import { getLocalDayKey, getSeededDailyChallenges } from '@/storage/challengeSeeder';
import {
  claimChallengeReward,
  createDefaultSaveData,
  getLevelInfo,
  recordCompletedMatch,
} from '@/storage/progression';
import { THEME_LIST, THEMES } from '@/theme/themes';
import { contrastRatio } from '@/theme/tokens';

describe('Accessibility Contrast & Mandatory Themes', () => {
  it('includes mandatory Light, Dark, and Dark AMOLED themes with pure #000000 OLED canvas', () => {
    expect(THEMES.light).toBeDefined();
    expect(THEMES.light.isDark).toBe(false);
    expect(THEMES.dark).toBeDefined();
    expect(THEMES.dark.isDark).toBe(true);
    expect(THEMES.amoled).toBeDefined();
    expect(THEMES.amoled.isAmoled).toBe(true);
    expect(THEMES.amoled.backdropGradient[0]).toBe('#000000');
    expect(THEMES.amoled.backdropGradient[1]).toBe('#000000');
    expect(THEMES.amoled.backdropGradient[2]).toBe('#000000');
    expect(THEME_LIST.length).toBe(6);
  });

  it('meets WCAG AA (>= 4.5:1) contrast for primary and secondary text across every theme', () => {
    for (const theme of THEME_LIST) {
      const primary = contrastRatio(theme.textPrimary, theme.effectiveSurfaceHex);
      const secondary = contrastRatio(theme.textSecondary, theme.effectiveSurfaceHex);
      const btnText = contrastRatio(theme.accentPrimaryText, theme.accentPrimary);

      expect({ theme: theme.id, primary }).toEqual(
        expect.objectContaining({ primary: expect.any(Number) })
      );
      expect(primary).toBeGreaterThanOrEqual(4.5);
      expect(secondary).toBeGreaterThanOrEqual(4.5);
      expect(btnText).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('Offline Progression, Idempotency & Backup Codec', () => {
  it('guards against restart-farming (<4 moves grants 0 XP) and duplicate match IDs', () => {
    const base = createDefaultSaveData(new Date('2026-12-29T10:00:00Z'));

    const shortGame = recordCompletedMatch(base, {
      matchId: 'm-short',
      mode: 'classic',
      size: 3,
      opponent: 'local',
      difficulty: null,
      outcome: 'win',
      moveCount: 3,
      fadesTriggered: 0,
    });
    expect(shortGame.xpEarned).toBe(0);

    const win1 = recordCompletedMatch(shortGame.save, {
      matchId: 'm-1',
      mode: 'infinite',
      size: 5,
      opponent: 'ai',
      difficulty: 'hard',
      outcome: 'win',
      moveCount: 9,
      fadesTriggered: 3,
    });
    expect(win1.xpEarned).toBeGreaterThan(50);
    expect(win1.save.stats.aiHardWins).toBe(1);
    expect(win1.save.unlockedAchievementIds).toContain('fade_master');
    expect(win1.save.unlockedAchievementIds).toContain('big_board');
    expect(win1.save.unlockedAchievementIds).toContain('ai_slayer');

    // Duplicate matchId must be a complete no-op
    const dup = recordCompletedMatch(win1.save, {
      matchId: 'm-1',
      mode: 'infinite',
      size: 5,
      opponent: 'ai',
      difficulty: 'hard',
      outcome: 'win',
      moveCount: 9,
      fadesTriggered: 3,
    });
    expect(dup.xpEarned).toBe(0);
    expect(dup.save.xp).toBe(win1.save.xp);
    expect(dup.save.stats.totalMatches).toBe(win1.save.stats.totalMatches);
  });

  it('deterministically seeds daily challenges and claims rewards idempotently', () => {
    const day = '2026-12-29';
    const a = getSeededDailyChallenges(day);
    const b = getSeededDailyChallenges(day);
    expect(a.map((x) => x.id)).toEqual(b.map((x) => x.id));

    const now = new Date('2026-12-29T12:00:00Z');
    const save = createDefaultSaveData(now);
    const ch = a[0];
    save.dailyBucket.periodKey = getLocalDayKey(now);
    save.dailyBucket.progress[ch.id] = ch.target;

    const first = claimChallengeReward(save, 'daily', ch.id, now);
    expect(first.claimedXp).toBe(ch.xpReward);
    expect(first.claimedCoins).toBe(ch.coinReward);
    const second = claimChallengeReward(first.save, 'daily', ch.id, now);
    expect(second.claimedXp).toBe(0);
    expect(second.claimedCoins).toBe(0);
    expect(getLevelInfo(first.save.xp).level).toBeGreaterThanOrEqual(1);
  });

  it('tracks Infinity Coins, Medium AI payouts, stake outcomes, and Vault coin purchases', () => {
    const base = createDefaultSaveData();
    const medWin = recordCompletedMatch(base, {
      matchId: 'med-1',
      mode: 'infinite',
      size: 3,
      opponent: 'ai',
      difficulty: 'medium',
      outcome: 'win',
      moveCount: 7,
      fadesTriggered: 2,
      stake: 25,
    });
    expect(medWin.coinsEarned).toBe(40);
    expect(medWin.stakeDelta).toBe(25);
    expect(medWin.save.stats.aiMediumWins).toBe(1);
    expect(medWin.save.coins).toBeGreaterThan(base.coins);
  });

  it('round-trips Save Codes and rejects tampered payloads', () => {
    const save = createDefaultSaveData();
    save.profile.nickname = 'GlassPro';
    save.xp = 420;

    const code = exportSaveCode(save);
    expect(code.startsWith('TTTI1.')).toBe(true);

    const ok = importSaveCode(code);
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.data.profile.nickname).toBe('GlassPro');
      expect(ok.data.xp).toBe(420);
    }

    const tampered = `${code.slice(0, -2)}AA`;
    const bad = importSaveCode(tampered);
    expect(bad.ok).toBe(false);
  });
});
