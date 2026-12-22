import { StyleSheet, Text, View } from 'react-native';

import { barkadaColors, displayFont, useTheme } from '@/theme';

interface Props {
  name: string;
  /** Position in the bill's list of people, which decides the color. */
  index: number;
  size?: number;
  /** Set for a choosable avatar: chosen is filled with a check, not chosen is outlined. */
  isChosen?: boolean;
}

/** A friend's badge. Always shown beside their name, so screen readers skip it. */
export function Avatar({ name, index, size = 36, isChosen }: Props) {
  const theme = useTheme();
  const friend = barkadaColors[index % barkadaColors.length] ?? barkadaColors[0];
  const isOutlined = isChosen === false;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ width: size, height: size }}>
      <View
        style={[
          styles.circle,
          { borderRadius: size / 2, borderColor: isOutlined ? theme.textMuted : friend.background },
          !isOutlined && { backgroundColor: friend.background },
        ]}>
        <Text
          allowFontScaling={false}
          style={{
            fontFamily: displayFont,
            fontSize: size * 0.48,
            lineHeight: size * 0.72,
            color: isOutlined ? theme.textMuted : friend.text,
          }}>
          {(Array.from(name.trim())[0] ?? '?').toUpperCase()}
        </Text>
      </View>
      {isChosen && (
        <View
          style={[styles.check, { backgroundColor: theme.primary, borderColor: theme.surface }]}>
          <Text allowFontScaling={false} style={[styles.checkMark, { color: theme.onPrimary }]}>
            ✓
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { flex: 1, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  check: {
    position: 'absolute',
    right: -5,
    bottom: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
});
