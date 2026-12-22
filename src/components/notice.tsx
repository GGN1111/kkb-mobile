import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

type Props = PropsWithChildren<{ tone: 'ok' | 'warn' | 'info' }>;

/** A message about the bill as a whole. The text itself must say what the color means. */
export function Notice({ tone, children }: Props) {
  const theme = useTheme();
  const background = { ok: theme.okSurface, warn: theme.warnSurface, info: theme.surface };
  return <View style={[styles.notice, { backgroundColor: background[tone] }]}>{children}</View>;
}

const styles = StyleSheet.create({
  notice: { padding: spacing.md, gap: spacing.sm, borderRadius: radius.md },
});
