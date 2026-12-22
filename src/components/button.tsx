import { Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { brand, displayFont, fontSize, minTouchSize, radius, spacing, useTheme } from '@/theme';

const PRESSED_SCALE = 0.96;

type Props = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** accent: add or share. primary: move forward. */
  variant?: 'accent' | 'primary' | 'secondary' | 'danger';
  /** Draws a plus sign before the label. */
  plus?: boolean;
};

export function Button({ label, variant = 'primary', plus = false, ...pressableProps }: Props) {
  const theme = useTheme();
  const { background, border, text } = {
    accent: { background: brand.mango, border: brand.mango, text: brand.onMango },
    primary: { background: theme.primary, border: theme.primary, text: theme.onPrimary },
    secondary: { background: theme.surface, border: theme.border, text: theme.text },
    danger: { background: 'transparent', border: 'transparent', text: theme.danger },
  }[variant];
  const scale = useSharedValue(1);
  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      {...pressableProps}
      onPressIn={(event) => {
        scale.set(withTiming(PRESSED_SCALE, { duration: 80 }));
        pressableProps.onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.set(withSpring(1, { duration: 300 }));
        pressableProps.onPressOut?.(event);
      }}>
      {({ pressed }) => (
        <Animated.View
          style={[
            styles.button,
            scaleStyle,
            { backgroundColor: background, borderColor: border },
            pressed && styles.pressed,
            pressableProps.disabled && styles.disabled,
          ]}>
          {plus && (
            <View style={styles.plus}>
              <View style={[styles.plusBar, { backgroundColor: text }]} />
              <View style={[styles.plusBar, styles.plusUpright, { backgroundColor: text }]} />
            </View>
          )}
          <Text style={[styles.label, { color: text }]}>{label}</Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: minTouchSize + 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1.5,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
  label: {
    flexShrink: 1,
    fontFamily: displayFont,
    fontSize: fontSize.body + 1,
    lineHeight: 24,
    textAlign: 'center',
  },
  plus: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  plusBar: { position: 'absolute', width: 16, height: 3.5, borderRadius: 2 },
  plusUpright: { transform: [{ rotate: '90deg' }] },
});
