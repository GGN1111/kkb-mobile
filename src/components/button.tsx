import { Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native';

import { brand, displayFont, fontSize, minTouchSize, radius, spacing, useTheme } from '@/theme';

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

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} {...pressableProps}>
      {({ pressed }) => (
        <View
          style={[
            styles.button,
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
        </View>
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
  pressed: { opacity: 0.75 },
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
