import { Children, type PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { radius, spacing, useTheme } from '@/theme';

/** One surface for a list, with a line between rows instead of a box around each. */
export function Sheet({ children }: PropsWithChildren) {
  const theme = useTheme();
  return (
    <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
      {Children.map(children, (child, index) =>
        child ? (
          <View style={[styles.row, index > 0 && { borderTopWidth: 1, borderColor: theme.border }]}>
            {child}
          </View>
        ) : null,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { borderRadius: radius.md, paddingHorizontal: spacing.md },
  row: { paddingVertical: spacing.md },
});
