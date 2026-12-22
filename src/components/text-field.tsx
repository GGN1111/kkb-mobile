import type { ComponentProps } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { fontSize, minTouchSize, radius, spacing, useTheme } from '@/theme';

import { AppText } from './app-text';

type Props = ComponentProps<typeof TextInput> & {
  label: string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  hint?: string;
  error?: string | null;
};

export function TextField({ label, hideLabel = false, hint, error, ...inputProps }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.field}>
      {!hideLabel && <AppText variant="strong">{label}</AppText>}
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={theme.textMuted}
        {...inputProps}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: theme.surface,
            borderColor: error ? theme.danger : theme.border,
          },
        ]}
      />
      {hint && <AppText variant="muted">{hint}</AppText>}
      {error && (
        <AppText variant="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  input: {
    minHeight: minTouchSize,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
    fontSize: fontSize.body,
  },
});
