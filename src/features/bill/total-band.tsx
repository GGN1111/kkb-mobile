import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { TornEdge } from '@/components/torn-edge';
import type { BillResult } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { barkadaColors, brand, displayFont, radius, spacing } from '@/theme';

/** The bill total, with a bar showing how much of it each person pays. */
export function TotalBand({ label, result }: { label: string; result: BillResult }) {
  return (
    <View>
      <View style={styles.band}>
        <AppText variant="strong" style={styles.label}>
          {label}
        </AppText>
        <AppText variant="amount" style={styles.total}>
          {formatPesos(result.total)}
        </AppText>
        {result.total > 0 && (
          // Decorative: the same amounts are listed as text right below.
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            aria-hidden
            style={styles.bar}>
            {result.people.map(({ personId, total }, index) =>
              total > 0 ? (
                <View
                  key={personId}
                  style={{
                    flexGrow: total,
                    flexBasis: 0,
                    backgroundColor: barkadaColors[index % barkadaColors.length]?.background,
                  }}
                />
              ) : null,
            )}
          </View>
        )}
      </View>
      <TornEdge color={brand.leaf} />
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    alignItems: 'center',
    padding: spacing.md,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
    backgroundColor: brand.leaf,
  },
  label: { color: brand.onLeafMuted },
  total: { fontFamily: displayFont, fontSize: 38, lineHeight: 50, color: brand.onLeaf },
  // The white frame and gaps keep every color visible on the green band.
  bar: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: 2,
    height: 18,
    marginTop: spacing.xs,
    padding: 2,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
});
