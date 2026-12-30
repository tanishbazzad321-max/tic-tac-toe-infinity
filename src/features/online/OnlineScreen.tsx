import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { CoinPill } from '@/components/glass/CoinPill';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BoardSize, GameMode } from '@/engine/types';
import {
  createCustomRoom,
  enqueueQuickMatch,
  joinRoomByCode,
  listOpenRooms,
} from '@/online/onlineService';
import { isSupabaseConfigured } from '@/online/supabase';
import { OnlineRoom, ROOM_STAKE_OPTIONS } from '@/online/types';
import { useAppState } from '@/storage/AppStateProvider';
import { useTheme } from '@/theme/ThemeProvider';

const SETUP_CHECKLIST = [
  '1. Free Supabase Project URL (EXPO_PUBLIC_SUPABASE_URL)',
  '2. Supabase Public Anon Key (EXPO_PUBLIC_SUPABASE_ANON_KEY)',
  '3. Run SQL file: supabase/migrations/001_online_multiplayer.sql',
  '4. Enable Anonymous Sign-Ins in Supabase → Auth Settings',
  '5. Deploy Edge Function: supabase functions deploy submit-move',
];

export function OnlineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { save, pushToast } = useAppState();
  const [isOnline, setIsOnline] = useState(true);
  const [roomName, setRoomName] = useState(`${save.profile.nickname}'s Table`);
  const [mode, setMode] = useState<GameMode>('infinite');
  const [size, setSize] = useState<BoardSize>(3);
  const [stake, setStake] = useState<number>(25);
  const [isPublic, setIsPublic] = useState(true);
  const [joinCode, setJoinCode] = useState('');
  const [openRooms, setOpenRooms] = useState<OnlineRoom[]>([]);
  const [createdRoom, setCreatedRoom] = useState<OnlineRoom | null>(null);
  const [busy, setBusy] = useState(false);
  const [showSetup, setShowSetup] = useState(!isSupabaseConfigured());
  const [notice, setNotice] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  const refreshRooms = useCallback(async () => {
    const res = await listOpenRooms();
    if (res.ok && res.data) {
      setOpenRooms(res.data);
    }
  }, []);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOnline(Boolean(state.isConnected));
    });
    refreshRooms();
    return () => unsub();
  }, [refreshRooms]);

  const handleCreate = async () => {
    if (stake > save.coins) {
      setNotice(`You have ${save.coins} Coins. Lower stake or beat Medium AI to earn more!`);
      return;
    }
    setBusy(true);
    setNotice(null);
    const res = await createCustomRoom({
      roomName,
      mode,
      size: mode === 'classic' ? 3 : size,
      coinStake: stake,
      isPublic,
    });
    setBusy(false);
    if (!res.ok || !res.data) {
      setNotice(res.error ?? 'Could not create room.');
      return;
    }
    setCreatedRoom(res.data);
    refreshRooms();
  };

  const handleJoin = async (codeOverride?: string) => {
    const targetCode = codeOverride ?? joinCode;
    setBusy(true);
    setNotice(null);
    const res = await joinRoomByCode(targetCode);
    setBusy(false);
    if (!res.ok) {
      setNotice(res.error ?? 'Failed to join room.');
      return;
    }
    pushToast({ title: `Joined Room ${res.data?.code}`, subtitle: `Pot: ${(res.data?.coinStake ?? 0) * 2} Coins`, tone: 'success' });
  };

  const handleQuickMatch = async () => {
    setBusy(true);
    setNotice(null);
    const res = await enqueueQuickMatch(mode, mode === 'classic' ? 3 : size, stake);
    setBusy(false);
    if (!res.ok) {
      setNotice(res.error ?? 'Matchmaking unavailable.');
      return;
    }
    pushToast({ title: 'Queued for Quick Match', subtitle: `Stake: ${stake} Coins`, tone: 'info' });
  };

  const launchAiStake = (diff: 'medium' | 'hard', boardSize: BoardSize, stakeAmt: number) => {
    const safeStake = Math.min(stakeAmt, save.coins);
    router.push({
      pathname: '/game',
      params: {
        mode: 'infinite',
        size: String(boardSize),
        opponent: 'ai',
        difficulty: diff,
        stake: String(safeStake),
      },
    });
  };

  return (
    <AmbientBackdrop>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 10, 20),
            paddingBottom: Math.max(insets.bottom + 28, 36),
          },
        ]}
      >
        <ScreenHeader
          title="Rooms & Lobby"
          subtitle="Custom Rooms · Coin Stakes · Open Lobby"
          right={<CoinPill coins={save.coins} />}
        />

        {/* Connection & Required Details Card */}
        <GlassCard
          radius={20}
          borderColor={!isOnline || !configured ? theme.fadeWarning : theme.success}
          contentStyle={{ gap: 10 }}
        >
          <Pressable
            onPress={() => setShowSetup((v) => !v)}
            style={styles.bannerHeader}
            accessibilityRole="button"
          >
            <Ionicons
              name={configured && isOnline ? 'cloud-done-outline' : 'information-circle-outline'}
              size={20}
              color={configured && isOnline ? theme.success : theme.fadeWarning}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerTitle, { color: theme.textPrimary }]}>
                {configured && isOnline
                  ? 'Live Supabase Backend Connected'
                  : 'Details Needed to Enable Live Online Rooms'}
              </Text>
              <Text style={[styles.bannerSub, { color: theme.textSecondary }]}>
                {configured && isOnline
                  ? 'Tap to inspect server setup checklist'
                  : 'Tap to expand setup details (zero login required for players!)'}
              </Text>
            </View>
            <Ionicons
              name={showSetup ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={theme.textMuted}
            />
          </Pressable>

          {showSetup ? (
            <View style={[styles.checklistBox, { backgroundColor: theme.glassTile, borderColor: theme.glassBorder }]}>
              {SETUP_CHECKLIST.map((line) => (
                <Text key={line} style={[styles.checkItem, { color: theme.textSecondary }]}>
                  {line}
                </Text>
              ))}
              <Text style={[styles.checkHint, { color: theme.accentPrimary }]}>
                Add the URL & Anon Key into `.env` (see `.env.example`) — no player email or password needed.
              </Text>
            </View>
          ) : null}
        </GlassCard>

        {notice ? (
          <GlassCard radius={16} borderColor={theme.accentX} contentStyle={{ paddingVertical: 11 }}>
            <Text style={[styles.noticeText, { color: theme.textPrimary }]}>{notice}</Text>
          </GlassCard>
        ) : null}

        {/* Offline / Instant Coin Stake Practice Matches */}
        <GlassCard radius={22} borderColor={theme.coinColor} contentStyle={{ gap: 10 }}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Instant Coin Arena</Text>
              <Text style={[styles.helper, { color: theme.textSecondary }]}>
                Grind Medium AI (+40 Coins) or double your stake offline!
              </Text>
            </View>
            <Ionicons name="flash" size={20} color={theme.coinColor} />
          </View>
          <View style={styles.row}>
            <GlassButton
              label="Medium (25)"
              compact
              variant="glass"
              style={{ flex: 1 }}
              onPress={() => launchAiStake('medium', 3, 25)}
            />
            <GlassButton
              label="Hard 7×7 (50)"
              compact
              variant="primary"
              style={{ flex: 1 }}
              onPress={() => launchAiStake('hard', 7, 50)}
            />
          </View>
        </GlassCard>

        {/* Available Public Online Rooms */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Available Open Rooms</Text>
            <Pressable onPress={refreshRooms} style={styles.refreshBtn}>
              <Ionicons name="refresh" size={16} color={theme.accentPrimary} />
              <Text style={[styles.refreshText, { color: theme.accentPrimary }]}>Refresh</Text>
            </Pressable>
          </View>

          {openRooms.length === 0 ? (
            <View style={[styles.emptyLobby, { backgroundColor: theme.glassTile, borderColor: theme.glassBorder }]}>
              <Ionicons name="people-outline" size={24} color={theme.textMuted} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {configured
                  ? 'No public rooms waiting right now. Create a custom room below to appear here!'
                  : 'Connect Supabase above to browse live waiting rooms worldwide.'}
              </Text>
            </View>
          ) : (
            openRooms.map((room) => (
              <View
                key={room.id}
                style={[styles.roomCard, { backgroundColor: theme.glassTile, borderColor: theme.glassBorder }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.roomName, { color: theme.textPrimary }]} numberOfLines={1}>
                    {room.roomName}
                  </Text>
                  <Text style={[styles.roomMeta, { color: theme.textSecondary }]}>
                    {room.mode === 'infinite' ? 'Infinite' : 'Classic'} {room.size}×{room.size} · Code {room.code}
                  </Text>
                </View>
                <View style={[styles.stakeBadge, { backgroundColor: theme.coinSoft }]}>
                  <Text style={[styles.stakeBadgeText, { color: theme.coinColor }]}>
                    {room.coinStake === 0 ? 'FREE' : `${room.coinStake * 2} POT`}
                  </Text>
                </View>
                <GlassButton
                  label="Join"
                  compact
                  variant="primary"
                  disabled={busy || room.coinStake > save.coins}
                  onPress={() => handleJoin(room.code)}
                />
              </View>
            ))
          )}
        </GlassCard>

        {/* Join Custom Room by Code */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Join Custom Room by Code</Text>
          <View style={styles.joinRow}>
            <TextInput
              value={joinCode}
              onChangeText={(t) => setJoinCode(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
              placeholder="A7K9P2"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="characters"
              style={[
                styles.codeInput,
                {
                  color: theme.textPrimary,
                  backgroundColor: theme.glassTile,
                  borderColor: theme.glassBorder,
                },
              ]}
            />
            <GlassButton
              label="Join"
              variant="primary"
              disabled={busy || joinCode.length !== 6 || !isOnline}
              onPress={() => handleJoin()}
            />
          </View>
        </GlassCard>

        {/* Create Custom Room */}
        <GlassCard radius={22} contentStyle={{ gap: 12 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Create Custom Room</Text>
          <TextInput
            value={roomName}
            onChangeText={setRoomName}
            maxLength={26}
            placeholder="Custom room name"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.nameInput,
              {
                color: theme.textPrimary,
                backgroundColor: theme.glassTile,
                borderColor: theme.glassBorder,
              },
            ]}
          />
          <View style={styles.row}>
            {(['classic', 'infinite'] as GameMode[]).map((m) => (
              <Pressable
                key={m}
                onPress={() => {
                  setMode(m);
                  if (m === 'classic') setSize(3);
                }}
                style={[
                  styles.pill,
                  {
                    backgroundColor: mode === m ? theme.accentPrimary : theme.glassTile,
                    borderColor: mode === m ? theme.accentPrimary : theme.glassBorder,
                  },
                ]}
              >
                <Text style={[styles.pillText, { color: mode === m ? theme.accentPrimaryText : theme.textPrimary }]}>
                  {m === 'classic' ? 'Classic' : 'Infinite'}
                </Text>
              </Pressable>
            ))}
          </View>
          {mode === 'infinite' ? (
            <View style={styles.row}>
              {([3, 5, 7] as BoardSize[]).map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setSize(s)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: size === s ? theme.accentXSoft : theme.glassTile,
                      borderColor: size === s ? theme.accentX : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: size === s ? theme.accentX : theme.textPrimary }]}>
                    {s}×{s}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>COIN ENTRY STAKE</Text>
          <View style={styles.stakeRow}>
            {ROOM_STAKE_OPTIONS.map((amt) => {
              const active = stake === amt;
              const disabledAmt = amt > save.coins;
              return (
                <Pressable
                  key={amt}
                  disabled={disabledAmt}
                  onPress={() => setStake(amt)}
                  style={[
                    styles.stakePill,
                    {
                      backgroundColor: active ? theme.coinSoft : theme.glassTile,
                      borderColor: active ? theme.coinColor : theme.glassBorder,
                      opacity: disabledAmt ? 0.4 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.stakeText, { color: active ? theme.coinColor : theme.textPrimary }]}>
                    {amt === 0 ? 'Free' : amt}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.switchTitle, { color: theme.textPrimary }]}>List in Open Lobby</Text>
              <Text style={[styles.helper, { color: theme.textSecondary }]}>
                Turn off for code-only private friend matches
              </Text>
            </View>
            <Switch
              value={isPublic}
              onValueChange={setIsPublic}
              trackColor={{ true: theme.accentPrimary, false: theme.glassBorder }}
            />
          </View>

          {createdRoom ? (
            <View style={[styles.codeBox, { backgroundColor: theme.glassTile, borderColor: theme.accentX }]}>
              <Text style={[styles.codeText, { color: theme.textPrimary }]}>{createdRoom.code}</Text>
              <View style={styles.row}>
                <GlassButton
                  label="Copy"
                  compact
                  icon="copy-outline"
                  style={{ flex: 1 }}
                  onPress={async () => {
                    await Clipboard.setStringAsync(createdRoom.code);
                    pushToast({ title: 'Code Copied', tone: 'info' });
                  }}
                />
                <GlassButton
                  label="Share"
                  compact
                  variant="primary"
                  icon="share-outline"
                  style={{ flex: 1 }}
                  onPress={() => {
                    Share.share({
                      message: `Join "${createdRoom.roomName}" on Tic Tac Toe Infinity! Code: ${createdRoom.code} (Stake: ${createdRoom.coinStake} Coins)`,
                    }).catch(() => undefined);
                  }}
                />
              </View>
            </View>
          ) : (
            <View style={styles.row}>
              <GlassButton
                label="Host Room"
                variant="primary"
                icon="add-circle-outline"
                style={{ flex: 1 }}
                disabled={busy || !isOnline}
                onPress={handleCreate}
              />
              <GlassButton
                label="Quick Match"
                icon="flash-outline"
                style={{ flex: 1 }}
                disabled={busy || !isOnline}
                onPress={handleQuickMatch}
              />
            </View>
          )}
        </GlassCard>
      </ScrollView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, gap: 14, maxWidth: 540, width: '100%', alignSelf: 'center' },
  bannerHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bannerTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 13.5 },
  bannerSub: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 11.5 },
  checklistBox: { borderRadius: 14, borderWidth: 1, padding: 12, gap: 5 },
  checkItem: { fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 11.5 },
  checkHint: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11.5, marginTop: 4 },
  noticeText: { fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 12.5 },
  sectionLabel: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 10.5, letterSpacing: 1.1 },
  sectionTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 16 },
  helper: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  refreshBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  refreshText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 12 },
  emptyLobby: { borderRadius: 16, borderWidth: 1, padding: 18, alignItems: 'center', gap: 8 },
  emptyText: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 12, textAlign: 'center', lineHeight: 17 },
  roomCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1 },
  roomName: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 13.5 },
  roomMeta: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 11.5 },
  stakeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  stakeBadgeText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 10 },
  joinRow: { flexDirection: 'row', gap: 10 },
  codeInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 18,
    letterSpacing: 3,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  nameInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 14,
  },
  pill: { flex: 1, paddingVertical: 10, borderRadius: 13, borderWidth: 1, alignItems: 'center' },
  pillText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 12.5 },
  stakeRow: { flexDirection: 'row', gap: 6 },
  stakePill: { flex: 1, paddingVertical: 9, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  stakeText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 12, fontVariant: ['tabular-nums'] },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  switchTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 13.5 },
  codeBox: { borderRadius: 16, borderWidth: 1.5, padding: 14, gap: 10, alignItems: 'center' },
  codeText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 28, letterSpacing: 6, fontVariant: ['tabular-nums'] },
});
