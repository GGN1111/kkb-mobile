import { StyleSheet, Text, type TextProps } from 'react-native';

import { fontSize, useTheme } from '@/theme';

type Props = TextProps & { variant?: 'body' | 'strong' | 'muted' | 'heading' | 'danger' };

export function AppText({ variant = 'body', style, ...props }: Props) {
  const theme = useTheme();
  const color = { muted: theme.textMuted, danger: theme.danger }[variant as string] ?? theme.text;

  return (
    <Text
      accessibilityRole={variant === 'heading' ? 'header' : undefined}
      {...props}
      style={[styles[variant], { color }, style]}
    />
  );
}

const styles = StyleSheet.create({
  body: { fontSize: fontSize.body },
  strong: { fontSize: fontSize.body, fontWeight: '600' },
  muted: { fontSize: fontSize.small },
  heading: { fontSize: fontSize.heading, fontWeight: '600' },
  danger: { fontSize: fontSize.small },
});
