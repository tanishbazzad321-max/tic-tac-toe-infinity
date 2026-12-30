import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

interface CoinPillProps {
  coins: number;
  compact?: boolean;
}

export function CoinPill({ coins, compact = false }: CoinPillProps) {
  const { theme } = useTheme();
  return (
    <View
      accessibilityLabel={`${coins.toLocaleString()} Infinity Coins`}
      style={[
        styles.pill,
        compact ? styles.compact : styles.regular,
        {
          backgroundColor: theme.coinSoft,
          borderColor: `${theme.coinColor}55`,
        },
      ]}
    >
      <Ionicons name="ellipse" size={compact ? 11 : 13} color={theme.coinColor} />
      <Text
        style={[
          styles.text,
          { color: theme.coinColor, fontSize: compact ? 11.5 : 13 },
        ]}
      >
        {coins.toLocaleString()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 99,
    borderWidth: 1,
  },
  regular: {
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  compact: {
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  text: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.2,
  },
});
