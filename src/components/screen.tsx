import type { PropsWithChildren, ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing, useTheme } from '@/theme';

import { AppText } from './app-text';

type Props = PropsWithChildren<{
  description?: string;
  /** Main actions, kept in reach at the bottom while the content scrolls. */
  footer?: ReactNode;
}>;

export function Screen({ description, footer, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // With a footer, the content never reaches the bottom edge. Without one, iOS adds the inset
  // itself through contentInsetAdjustmentBehavior.
  const contentInset = footer || Platform.OS === 'ios' ? 0 : insets.bottom;

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={styles.screen}
        contentContainerStyle={[styles.content, { paddingBottom: contentInset + spacing.lg }]}>
        {description && <AppText variant="lead">{description}</AppText>}
        {children}
      </ScrollView>
      {footer && (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              paddingBottom: Math.max(insets.bottom, spacing.md),
            },
          ]}>
          {footer}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.lg },
  footer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    gap: spacing.md,
    borderTopWidth: 1,
  },
});
