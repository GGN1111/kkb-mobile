import { Children, type PropsWithChildren } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { LARGE_TEXT_SCALE, spacing } from '@/theme';

/** Equal-width buttons side by side, or stacked when the phone's text size is large. */
export function ButtonRow({ children }: PropsWithChildren) {
  const isStacked = useWindowDimensions().fontScale > LARGE_TEXT_SCALE;
  return (
    <View style={[styles.buttons, !isStacked && styles.sideBySide]}>
      {Children.map(children, (child) =>
        child ? <View style={!isStacked && styles.equal}>{child}</View> : null,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  buttons: { gap: spacing.sm },
  sideBySide: { flexDirection: 'row' },
  equal: { flex: 1 },
});
