import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

export function triggerSelection(): void {
  if (!hapticsEnabled || Platform.OS === 'web') return;
  Haptics.selectionAsync().catch(() => undefined);
}

export function triggerTap(style: 'light' | 'medium' | 'heavy' = 'light'): void {
  if (!hapticsEnabled || Platform.OS === 'web') return;
  const map = {
    light: Haptics.ImpactFeedbackStyle.Light,
    medium: Haptics.ImpactFeedbackStyle.Medium,
    heavy: Haptics.ImpactFeedbackStyle.Heavy,
  };
  Haptics.impactAsync(map[style]).catch(() => undefined);
}

export function triggerSuccess(): void {
  if (!hapticsEnabled || Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
}

export function triggerWarning(): void {
  if (!hapticsEnabled || Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
}
