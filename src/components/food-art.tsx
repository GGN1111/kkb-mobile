import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { FOOD_SPREAD_RATIO, foodSpread } from '@/art/food-spread';

/** Decorative, so screen readers skip it. */
export function FoodArt({ scene = foodSpread }: { scene?: string }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      style={{ aspectRatio: FOOD_SPREAD_RATIO }}>
      <SvgXml xml={scene} width="100%" height="100%" />
    </View>
  );
}
