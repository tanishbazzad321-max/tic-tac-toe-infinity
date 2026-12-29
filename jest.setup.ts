// Jest setup for Expo SDK 54 / React Native Testing Library
jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RN = require('react-native');

  const createAnimatedComponent = (Component: unknown) => Component;
  const mockValue = (v: unknown) => ({ value: v });
  const identity = (v: unknown) => v;
  const easing = {
    linear: identity,
    ease: identity,
    quad: identity,
    cubic: identity,
    bezier: () => identity,
    in: (fn: unknown) => fn,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
  };
  const chainable = {
    duration: () => chainable,
    delay: () => chainable,
    springify: () => chainable,
    damping: () => chainable,
    stiffness: () => chainable,
    mass: () => chainable,
    easing: () => chainable,
    withInitialValues: () => chainable,
    build: () => ({}),
  };

  const AnimatedView = React.forwardRef((props: Record<string, unknown>, ref: unknown) =>
    React.createElement(RN.View, { ...props, ref })
  );
  const AnimatedText = React.forwardRef((props: Record<string, unknown>, ref: unknown) =>
    React.createElement(RN.Text, { ...props, ref })
  );
  const AnimatedScrollView = React.forwardRef((props: Record<string, unknown>, ref: unknown) =>
    React.createElement(RN.ScrollView, { ...props, ref })
  );

  return {
    __esModule: true,
    default: {
      View: AnimatedView,
      Text: AnimatedText,
      ScrollView: AnimatedScrollView,
      createAnimatedComponent,
    },
    View: AnimatedView,
    Text: AnimatedText,
    ScrollView: AnimatedScrollView,
    createAnimatedComponent,
    useSharedValue: mockValue,
    useAnimatedStyle: (fn: () => Record<string, unknown>) => fn(),
    useAnimatedProps: (fn: () => Record<string, unknown>) => fn(),
    useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
    withTiming: (toValue: unknown) => toValue,
    withSpring: (toValue: unknown) => toValue,
    withDelay: (_delay: number, val: unknown) => val,
    withRepeat: (val: unknown) => val,
    withSequence: (...vals: unknown[]) => vals[vals.length - 1],
    cancelAnimation: jest.fn(),
    runOnJS: (fn: (...args: unknown[]) => unknown) => fn,
    interpolate: (val: number, input: number[], output: number[]) => {
      if (input.length < 2 || output.length < 2) return output[0] ?? 0;
      const t = Math.max(0, Math.min(1, (val - input[0]) / (input[1] - input[0] || 1)));
      return output[0] + t * (output[1] - output[0]);
    },
    interpolateColor: (_val: number, _input: number[], output: string[]) => output[0] ?? '#000000',
    Extrapolation: { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' },
    Easing: easing,
    FadeIn: chainable,
    FadeOut: chainable,
    FadeInDown: chainable,
    FadeInUp: chainable,
    FadeOutDown: chainable,
    ZoomIn: chainable,
    ZoomOut: chainable,
    SlideInDown: chainable,
    SlideOutDown: chainable,
    Layout: chainable,
    LinearTransition: chainable,
    useReducedMotion: () => false,
  };
});

jest.mock('react-native-gesture-handler', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RN = require('react-native');
  const gesture = {
    onBegin: () => gesture,
    onStart: () => gesture,
    onUpdate: () => gesture,
    onChange: () => gesture,
    onEnd: () => gesture,
    onFinalize: () => gesture,
    enabled: () => gesture,
    activeOffsetY: () => gesture,
    failOffsetX: () => gesture,
    minDistance: () => gesture,
  };
  return {
    GestureHandlerRootView: RN.View,
    GestureDetector: ({ children }: { children: unknown }) => children,
    Gesture: {
      Pan: () => gesture,
      Tap: () => gesture,
      Race: () => gesture,
      Simultaneous: () => gesture,
    },
  };
});

jest.mock('expo-blur', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RN = require('react-native');
  return { BlurView: RN.View };
});

jest.mock('expo-linear-gradient', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RN = require('react-native');
  return { LinearGradient: RN.View };
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
  selectionAsync: jest.fn(async () => undefined),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy', Soft: 'soft', Rigid: 'rigid' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-audio', () => ({
  createAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    seekTo: jest.fn(async () => undefined),
    remove: jest.fn(),
    volume: 1,
  })),
  setAudioModeAsync: jest.fn(async () => undefined),
}));

jest.mock('expo-clipboard', () => ({
  setStringAsync: jest.fn(async () => true),
  getStringAsync: jest.fn(async () => ''),
}));

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(async () => ({ isConnected: true, isInternetReachable: true })),
}));

jest.mock('react-native-mmkv', () => {
  class MockMMKV {
    private store = new Map<string, string>();
    getString(key: string): string | undefined {
      return this.store.get(key);
    }
    set(key: string, value: string | number | boolean): void {
      this.store.set(key, String(value));
    }
    delete(key: string): void {
      this.store.delete(key);
    }
    clearAll(): void {
      this.store.clear();
    }
    contains(key: string): boolean {
      return this.store.has(key);
    }
    getAllKeys(): string[] {
      return Array.from(this.store.keys());
    }
  }
  return { MMKV: MockMMKV };
});

jest.mock('@expo/vector-icons', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const RN = require('react-native');
  const MockIcon = (props: Record<string, unknown>) => React.createElement(RN.Text, props, '•');
  return { Ionicons: MockIcon, Feather: MockIcon, MaterialCommunityIcons: MockIcon };
});

jest.mock('expo-font', () => ({
  loadAsync: jest.fn(async () => undefined),
  isLoaded: jest.fn(() => true),
  useFonts: jest.fn(() => [true, null]),
}));
