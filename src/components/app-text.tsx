import { StyleSheet, Text, type TextProps } from 'react-native';

import { displayFont, fontSize, useTheme } from '@/theme';

type Props = TextProps & {
  variant?: 'body' | 'strong' | 'muted' | 'lead' | 'heading' | 'amount' | 'danger';
};

export function AppText({ variant = 'body', style, ...props }: Props) {
  const theme = useTheme();
  let color = theme.text;
  if (variant === 'muted' || variant === 'lead') color = theme.textMuted;
  if (variant === 'danger') color = theme.danger;

  return (
    <Text
      accessibilityRole={variant === 'heading' ? 'header' : undefined}
      {...props}
      style={[styles[variant], { color }, style]}
    />
  );
}

const styles = StyleSheet.create({
  body: { fontSize: fontSize.body, lineHeight: 22 },
  strong: { fontSize: fontSize.body, lineHeight: 22, fontWeight: '600' },
  muted: { fontSize: fontSize.small, lineHeight: 20 },
  lead: { fontSize: fontSize.body, lineHeight: 22 },
  heading: { fontSize: fontSize.heading, lineHeight: 28, fontFamily: displayFont },
  amount: { fontSize: fontSize.heading, lineHeight: 28, fontFamily: displayFont },
  danger: { fontSize: fontSize.small, lineHeight: 20 },
});
