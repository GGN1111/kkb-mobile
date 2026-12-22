import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { dishIcons } from '@/art/dish-icons';
import { useTheme } from '@/theme';

import { dishKind } from './dish-kind';

/** Always shown beside the dish's name, so screen readers skip it. */
export function DishPicture({ name }: { name: string }) {
  const theme = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={[styles.tile, { backgroundColor: theme.okSurface }]}>
      <SvgXml xml={dishIcons[dishKind(name)]} width={38} height={38} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
