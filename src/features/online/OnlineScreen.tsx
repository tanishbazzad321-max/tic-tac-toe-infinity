import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AmbientBackdrop } from '@/components/glass/AmbientBackdrop';
import { GlassButton } from '@/components/glass/GlassButton';
import { GlassCard } from '@/components/glass/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { BoardSize, GameMode } from '@/engine/types';
import { createPrivateRoom, enqueueQuickMatch, joinRoomByCode } from '@/online/onlineService';
import { isSupabaseConfigured } from '@/online/supabase';
import { OnlineRoom, QUICK_EMOTES, RECONNECT_GRACE_SECONDS, TURN_TIMER_SECONDS } from '@/online/types';
import { useAppState } from '@/storage/AppStateProvider';
import { useTheme } from '@/theme/ThemeProvider';

export function OnlineScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { pushToast } = useAppState();
  const [isOnline, setIsOnline] = useState(true);
  const [mode, setMode] = useState<GameMode>('infinite');
  const [size, setSize] = useState<BoardSize>(3);
  const [joinCode, setJoinCode] = useState('');
  const [createdRoom, setCreatedRoom] = useState<OnlineRoom | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOnline(Boolean(state.isConnected));
    });
    return () => unsub();
  }, []);

  const handleCreate = async () => {
    setBusy(true);
    setNotice(null);
    const res = await createPrivateRoom(mode, mode === 'classic' ? 3 : size);
    setBusy(false);
    if (!res.ok || !res.data) {
      setNotice(res.error ?? 'Could not create room.');
      return;
    }
    setCreatedRoom(res.data);
  };

  const handleJoin = async () => {
    setBusy(true);
    setNotice(null);
    const res = await joinRoomByCode(joinCode);
    setBusy(false);
    if (!res.ok) {
      setNotice(res.error ?? 'Failed to join room.');
      return;
    }
    pushToast({ title: `Joined Room ${res.data?.code}`, tone: 'success' });
  };

  const handleQuickMatch = async () => {
    setBusy(true);
    setNotice(null);
    const res = await enqueueQuickMatch(mode, mode === 'classic' ? 3 : size);
    setBusy(false);
    if (!res.ok) {
      setNotice(res.error ?? 'Matchmaking unavailable.');
      return;
    }
    pushToast({ title: 'Queued for Quick Match', subtitle: 'Waiting for opponent…', tone: 'info' });
  };

  return (
    <AmbientBackdrop>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(insets.top + 10, 20),
            paddingBottom: Math.max(insets.bottom + 24, 34),
          },
        ]}
      >
        <ScreenHeader
          title="Online Hub"
          subtitle="Anonymous Auth · Server-Validated · Zero Login"
        />

        {(!isOnline || !configured) ? (
          <GlassCard
            radius={20}
            borderColor={theme.fadeWarning}
            contentStyle={styles.bannerRow}
          >
            <Ionicons name="cloud-offline-outline" size={22} color={theme.fadeWarning} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.bannerTitle, { color: theme.textPrimary }]}>
                {!isOnline ? 'You are offline' : 'Offline-Ready Mode'}
              </Text>
              <Text style={[styles.bannerSub, { color: theme.textSecondary }]}>
                {!isOnline
                  ? 'Reconnect to create or join online rooms. Classic, Infinite & Unbeatable AI remain 100% playable!'
                  : 'Supabase keys are optional — configure EXPO_PUBLIC_SUPABASE_URL & ANON_KEY to enable live rooms, Edge Function move validation, and matchmaking.'}
              </Text>
            </View>
          </GlassCard>
        ) : null}

        {notice ? (
          <GlassCard radius={16} borderColor={theme.accentX} contentStyle={{ paddingVertical: 12 }}>
            <Text style={[styles.noticeText, { color: theme.textPrimary }]}>{notice}</Text>
          </GlassCard>
        ) : null}

        {/* Mode & Size Selector */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>ROOM FORMAT</Text>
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
                    borderColor: mode === m ? 'rgba(255,255,255,0.4)' : theme.glassBorder,
                  },
                ]}
              >
                <Text style={[styles.pillText, { color: mode === m ? theme.accentPrimaryText : theme.textPrimary }]}>
                  {m === 'classic' ? 'Classic 3×3' : 'Infinite Fade'}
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
        </GlassCard>

        {/* Private Room */}
        <GlassCard radius={22} contentStyle={{ gap: 12 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Private Room</Text>
          <Text style={[styles.helper, { color: theme.textSecondary }]}>
            Share a 6-character code for instant friend matches with a {TURN_TIMER_SECONDS}s turn timer and {RECONNECT_GRACE_SECONDS}s reconnect grace period.
          </Text>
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
                    pushToast({ title: 'Room Code Copied', tone: 'info' });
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
                      message: `Join my Tic Tac Toe Infinity room: ${createdRoom.code}`,
                    }).catch(() => undefined);
                  }}
                />
              </View>
            </View>
          ) : (
            <GlassButton
              label={busy ? 'Creating…' : 'Create Private Room'}
              variant="primary"
              icon="add-circle-outline"
              fullWidth
              disabled={busy || !isOnline}
              onPress={handleCreate}
            />
          )}
        </GlassCard>

        {/* Join by Code */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Join by Code</Text>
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
              onPress={handleJoin}
            />
          </View>
        </GlassCard>

        {/* Casual Quick Match */}
        <GlassCard radius={22} contentStyle={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Casual Quick Match</Text>
          <Text style={[styles.helper, { color: theme.textSecondary }]}>
            Automatically paired via 24h TTL queue. Preset quick-reaction emotes only — zero free-text chat!
          </Text>
          <GlassButton
            label="Find Opponent"
            icon="flash-outline"
            fullWidth
            disabled={busy || !isOnline}
            onPress={handleQuickMatch}
          />
          <View style={styles.emoteRow}>
            {QUICK_EMOTES.map((e) => (
              <View
                key={e.id}
                style={[styles.emoteChip, { backgroundColor: theme.glassTile, borderColor: theme.glassBorder }]}
              >
                <Text style={[styles.emoteText, { color: theme.textSecondary }]}>{e.label}</Text>
              </View>
            ))}
          </View>
        </GlassCard>
      </ScrollView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, gap: 14, maxWidth: 520, width: '100%', alignSelf: 'center' },
  bannerRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  bannerTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 14.5 },
  bannerSub: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 12, lineHeight: 17, marginTop: 2 },
  noticeText: { fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 12.5 },
  sectionLabel: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 11, letterSpacing: 1.1 },
  sectionTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 16 },
  helper: { fontFamily: 'PlusJakartaSans_500Medium', fontSize: 12.5, lineHeight: 18 },
  row: { flexDirection: 'row', gap: 8 },
  pill: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  pillText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 13 },
  codeBox: { borderRadius: 18, borderWidth: 1.5, padding: 14, gap: 12, alignItems: 'center' },
  codeText: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 28, letterSpacing: 6, fontVariant: ['tabular-nums'] },
  joinRow: { flexDirection: 'row', gap: 10 },
  codeInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 18,
    letterSpacing: 3,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  emoteRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  emoteChip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, borderWidth: 1 },
  emoteText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11.5 },
});
