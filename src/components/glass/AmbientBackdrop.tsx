import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Line, Pattern, Rect } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Clean, aurora-free architectural backdrop used across every screen.
 * Preserves pure #000000 pixels on Dark AMOLED while adding a whisper-light
 * precision drafting grid on non-AMOLED surfaces so frosted cards feel razor-sharp.
 */
export function AmbientBackdrop({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.backdropGradient[0] }]}>
      <LinearGradient
        colors={theme.backdropGradient}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {!theme.isAmoled ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Defs>
              <Pattern id="archGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <Line
                  x1="32"
                  y1="0"
                  x2="32"
                  y2="32"
                  stroke={theme.backdropRuleColor}
                  strokeWidth="1"
                />
                <Line
                  x1="0"
                  y1="32"
                  x2="32"
                  y2="32"
                  stroke={theme.backdropRuleColor}
                  strokeWidth="1"
                />
              </Pattern>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#archGrid)" />
          </Svg>
        </View>
      ) : null}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
});
