import { Pressable, StyleSheet, View } from 'react-native';

import { minTouchSize, radius, spacing, useTheme } from '@/theme';

import { AppText } from './app-text';

interface Props<T extends string> {
  /** Read by screen readers, and shown as a heading unless hidden. */
  label: string;
  hideLabel?: boolean;
  options: readonly { value: T; label: string; description?: string }[];
  value: T;
  onChange: (value: T) => void;
  direction?: 'row' | 'column';
}

export function OptionGroup<T extends string>({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
  direction = 'column',
}: Props<T>) {
  const theme = useTheme();
  return (
    <View style={styles.group}>
      {!hideLabel && <AppText variant="strong">{label}</AppText>}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={[styles.options, { flexDirection: direction }]}>
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={hideLabel ? `${label}: ${option.label}` : option.label}
              accessibilityState={{ checked: isSelected }}
              aria-checked={isSelected}
              onPress={() => onChange(option.value)}
              style={[
                styles.option,
                direction === 'row' && styles.rowOption,
                {
                  backgroundColor: theme.surface,
                  borderColor: isSelected ? theme.primary : theme.border,
                },
              ]}>
              <AppText variant={isSelected ? 'strong' : 'body'}>
                {isSelected ? '✓ ' : ''}
                {option.label}
              </AppText>
              {option.description && <AppText variant="muted">{option.description}</AppText>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  options: { gap: spacing.sm },
  option: {
    minHeight: minTouchSize,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  rowOption: { flex: 1, alignItems: 'center', paddingHorizontal: spacing.xs },
});
