import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { fontSize, minTouchSize, radius, spacing, useTheme } from '@/theme';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
};

export function Button({ label, variant = 'primary', ...pressableProps }: Props) {
  const theme = useTheme();
  const isPrimary = variant === 'primary';
  const textColor = { primary: theme.onPrimary, secondary: theme.text, danger: theme.danger };

  return (
    <Pressable
      accessibilityRole="button"
      {...pressableProps}
      style={StyleSheet.flatten([
        styles.button,
        {
          backgroundColor: isPrimary ? theme.primary : theme.surface,
          borderColor: isPrimary ? theme.primary : theme.border,
        },
        pressableProps.disabled && styles.disabled,
      ])}>
      <Text style={[styles.label, { color: textColor[variant] }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  label: { fontSize: fontSize.body, fontWeight: '600' },
});
