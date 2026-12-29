import { MMKV } from 'react-native-mmkv';

interface StorageAdapter {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  delete(key: string): void;
  clearAll(): void;
}

const memoryFallback = new Map<string, string>();

const fallbackAdapter: StorageAdapter = {
  getString: (k) => memoryFallback.get(k),
  set: (k, v) => {
    memoryFallback.set(k, v);
  },
  delete: (k) => {
    memoryFallback.delete(k);
  },
  clearAll: () => {
    memoryFallback.clear();
  },
};

function createStore(): StorageAdapter {
  try {
    const instance = new MMKV({ id: 'tic-tac-toe-infinity-v1' });
    return {
      getString: (k) => instance.getString(k),
      set: (k, v) => instance.set(k, v),
      delete: (k) => instance.delete(k),
      clearAll: () => instance.clearAll(),
    };
  } catch {
    // Graceful fallback if running in an environment without MMKV bindings (e.g., SSR)
    return fallbackAdapter;
  }
}

export const kvStore = createStore();

export function readJson<T>(key: string): T | null {
  const raw = kvStore.getString(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeJson<T>(key: string, value: T): void {
  kvStore.set(key, JSON.stringify(value));
}
