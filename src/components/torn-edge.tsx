import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const TEETH = 24;
const zigzag = Array.from(
  { length: TEETH },
  (_, tooth) => `L${tooth * 10 + 5} 8L${tooth * 10 + 10} 0`,
).join('');

/** The bottom of a receipt torn off the roll. Goes right below a block of the same color. */
export function TornEdge({ color }: { color: ColorValue }) {
  return (
    <Svg
      width="100%"
      height={10}
      viewBox={`0 0 ${TEETH * 10} 8`}
      preserveAspectRatio="none"
      // Overlaps the block above, so no gap shows between them.
      style={{ marginTop: -1 }}>
      <Path d={`M0 0${zigzag}Z`} fill={color} />
    </Svg>
  );
}
