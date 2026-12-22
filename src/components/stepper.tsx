import { Pressable, StyleSheet, View } from 'react-native';

import { haptics } from '@/lib/haptics';
import { minTouchSize, spacing, useTheme } from '@/theme';

import { AppText } from './app-text';

interface Props {
  /** What is being counted, such as "Quantity". */
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function Stepper({ label, value, onChange, min = 1, max = 99 }: Props) {
  const theme = useTheme();
  const renderButton = (symbol: string, action: string, next: number) => {
    const isDisabled = next < min || next > max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${action} ${label}`}
        disabled={isDisabled}
        onPress={() => {
          haptics.select();
          onChange(next);
        }}
        style={[
          styles.button,
          { borderColor: theme.border, backgroundColor: theme.surface },
          isDisabled && styles.disabled,
        ]}>
        <AppText variant="amount" allowFontScaling={false}>
          {symbol}
        </AppText>
      </Pressable>
    );
  };

  return (
    <View style={styles.row}>
      {renderButton('−', 'Decrease', value - 1)}
      <AppText variant="strong" accessibilityLabel={`${label}: ${value}`} style={styles.value}>
        {value}
      </AppText>
      {renderButton('+', 'Increase', value + 1)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  button: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: minTouchSize / 2,
  },
  disabled: { opacity: 0.4 },
  value: { minWidth: spacing.lg, textAlign: 'center' },
});
