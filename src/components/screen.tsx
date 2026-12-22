import type { PropsWithChildren } from 'react';
import { Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fontSize, spacing, useTheme } from '@/theme';

type Props = PropsWithChildren<{ description: string }>;

export function Screen({ description, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // On iOS, contentInsetAdjustmentBehavior already covers the header and bottom safe area.
  const bottomInset = Platform.OS === 'ios' ? 0 : insets.bottom;

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomInset + spacing.lg }]}>
      <Text style={[styles.description, { color: theme.textMuted }]}>{description}</Text>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, gap: spacing.md },
  description: { fontSize: fontSize.body },
});
