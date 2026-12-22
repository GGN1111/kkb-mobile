import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { LARGE_TEXT_SCALE, minTouchSize, radius, spacing, useTheme } from '@/theme';

import { AppText } from './app-text';
import { Sheet } from './sheet';

interface Props<T extends string> {
  label: string;
  options: readonly { value: T; label: string; description?: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** A labeled list of choices with room for descriptions. */
export function OptionGroup<T extends string>({ label, options, value, onChange }: Props<T>) {
  const theme = useTheme();
  return (
    <View style={styles.group}>
      <AppText variant="heading">{label}</AppText>
      <View accessibilityRole="radiogroup" accessibilityLabel={label}>
        <Sheet>
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityLabel={option.label}
                accessibilityHint={option.description}
                accessibilityState={{ checked: isSelected }}
                aria-checked={isSelected}
                onPress={() => {
                  haptics.select();
                  onChange(option.value);
                }}
                style={styles.option}>
                <View
                  style={[
                    styles.radio,
                    { borderColor: isSelected ? theme.primary : theme.textMuted },
                  ]}>
                  {isSelected && (
                    <View style={[styles.radioDot, { backgroundColor: theme.primary }]} />
                  )}
                </View>
                <View style={styles.optionText}>
                  <AppText variant={isSelected ? 'strong' : 'body'}>{option.label}</AppText>
                  {option.description && <AppText variant="muted">{option.description}</AppText>}
                </View>
              </Pressable>
            );
          })}
        </Sheet>
      </View>
    </View>
  );
}

/** Two or three short choices in one bar. The label is for screen readers only. */
export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  const theme = useTheme();
  const isStacked = useWindowDimensions().fontScale > LARGE_TEXT_SCALE;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[
        styles.bar,
        !isStacked && styles.barRow,
        { backgroundColor: theme.background, borderColor: theme.border },
      ]}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={`${label}: ${option.label}`}
            accessibilityState={{ checked: isSelected }}
            aria-checked={isSelected}
            onPress={() => {
              haptics.select();
              onChange(option.value);
            }}
            style={[
              styles.segment,
              !isStacked && styles.segmentEqual,
              isSelected && { backgroundColor: theme.primary },
            ]}>
            <AppText
              variant={isSelected ? 'strong' : 'body'}
              style={isSelected && { color: theme.onPrimary }}>
              {isSelected ? '✓ ' : ''}
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    // Fills the sheet row's padding, so the whole row can be tapped.
    marginVertical: -spacing.md,
    paddingVertical: spacing.md,
  },
  optionText: { flex: 1 },
  radio: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 12, height: 12, borderRadius: 6 },
  bar: { padding: 3, borderWidth: 1, borderRadius: radius.md },
  barRow: { flexDirection: 'row' },
  segment: {
    minHeight: minTouchSize - 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md - 4,
  },
  segmentEqual: { flex: 1 },
});
