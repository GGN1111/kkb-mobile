import { Children, type PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOut,
  LayoutAnimationConfig,
  LinearTransition,
} from 'react-native-reanimated';

import { radius, spacing, useTheme } from '@/theme';

const resize = LinearTransition.duration(220);

type Props = PropsWithChildren<{
  /** Milliseconds before a new row appears, for rows added while another screen is closing. */
  enterDelay?: number;
}>;

/**
 * One surface for a list, with a line between rows instead of a box around each. Rows added or
 * removed later are animated, unless the phone is set to reduce motion.
 */
export function Sheet({ enterDelay = 0, children }: Props) {
  const theme = useTheme();
  return (
    <LayoutAnimationConfig skipEntering skipExiting>
      <Animated.View layout={resize} style={[styles.sheet, { backgroundColor: theme.surface }]}>
        {Children.map(children, (child, index) =>
          child ? (
            <Animated.View
              entering={FadeInDown.duration(220).delay(enterDelay)}
              exiting={FadeOut.duration(140)}
              layout={resize}
              style={[styles.row, index > 0 && { borderTopWidth: 1, borderColor: theme.border }]}>
              {child}
            </Animated.View>
          ) : null,
        )}
      </Animated.View>
    </LayoutAnimationConfig>
  );
}

const styles = StyleSheet.create({
  sheet: { borderRadius: radius.md, paddingHorizontal: spacing.md },
  // Clipped, so a row that opens reveals its content instead of overlapping the next row.
  row: { paddingVertical: spacing.md, overflow: 'hidden' },
});
