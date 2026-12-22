import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { fontSize, minTouchSize, radius, spacing, useTheme } from '@/theme';

type Props = { href: Href; label: string; variant?: 'primary' | 'secondary' };

export function LinkButton({ href, label, variant = 'primary' }: Props) {
  const theme = useTheme();
  const isPrimary = variant === 'primary';

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="button"
        style={StyleSheet.flatten([
          styles.button,
          {
            backgroundColor: isPrimary ? theme.primary : theme.surface,
            borderColor: isPrimary ? theme.primary : theme.border,
          },
        ])}>
        <Text style={[styles.label, { color: isPrimary ? theme.onPrimary : theme.text }]}>
          {label}
        </Text>
      </Pressable>
    </Link>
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
  label: { fontSize: fontSize.body, fontWeight: '600' },
});
