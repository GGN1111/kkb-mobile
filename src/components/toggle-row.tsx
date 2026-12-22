import { StyleSheet, Switch, View } from 'react-native';

import { spacing, useTheme } from '@/theme';

import { AppText } from './app-text';

interface Props {
  label: string;
  hint: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleRow({ label, hint, value, onChange }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="strong">{label}</AppText>
        <AppText variant="muted">{hint}</AppText>
      </View>
      <Switch
        accessibilityLabel={label}
        accessibilityHint={hint}
        value={value}
        onValueChange={onChange}
        trackColor={{ true: theme.primary, false: theme.border }}
        thumbColor="#FFFFFF"
        // React Native Web colors the thumb separately when the switch is on.
        {...{ activeThumbColor: '#FFFFFF' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
});
