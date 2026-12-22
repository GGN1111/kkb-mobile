import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { fishballs } from '@/art/fishballs';
import { spacing } from '@/theme';

import { AppText } from './app-text';

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <View style={styles.empty}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
        <SvgXml xml={fishballs} width={150} height={48} />
      </View>
      <AppText variant="heading" style={styles.text}>
        {title}
      </AppText>
      <AppText variant="lead" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  text: { textAlign: 'center' },
});
