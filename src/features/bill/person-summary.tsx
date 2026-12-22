import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import type { Bill, Person, PersonBreakdown } from '@/lib/calc';
import { haptics } from '@/lib/haptics';
import { formatPesos } from '@/lib/money';
import { minTouchSize, spacing, useTheme } from '@/theme';

import { chargeLines, itemLines, type BreakdownLine } from './breakdown-lines';

const TYPE_LABELS = { regular: null, senior: 'Senior', pwd: 'PWD' };

interface Props {
  bill: Bill;
  person: Person;
  index: number;
  breakdown: PersonBreakdown;
}

/** One person's total, which opens to show how it was computed. */
export function PersonSummary({ bill, person, index, breakdown }: Props) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const items = itemLines(bill, breakdown);
  const typeLabel = TYPE_LABELS[person.type];
  const total = formatPesos(breakdown.total);
  const includesVat = bill.settings.vatMode === 'included' && breakdown.vat > 0;

  return (
    <View style={styles.person}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[person.name, typeLabel, total].filter(Boolean).join(', ')}
        accessibilityHint={isOpen ? 'Hides the math' : 'Shows the math'}
        accessibilityState={{ expanded: isOpen }}
        aria-expanded={isOpen}
        onPress={() => {
          haptics.select();
          setIsOpen(!isOpen);
        }}
        style={styles.header}>
        <Avatar name={person.name} index={index} size={40} />
        <View style={styles.name}>
          <AppText variant="strong">
            {person.name}
            {typeLabel && ` · ${typeLabel}`}
          </AppText>
          <AppText variant="muted">{isOpen ? '▾ Hide the math' : '▸ Show the math'}</AppText>
        </View>
        <AppText variant="amount">{total}</AppText>
      </Pressable>
      {isOpen && (
        <Animated.View
          entering={FadeIn.duration(220)}
          style={[styles.details, { borderColor: theme.border }]}>
          {items.length === 0 && <AppText variant="muted">No items assigned.</AppText>}
          {items.map((line) => (
            <Line key={line.key} line={line} />
          ))}
          {items.length > 0 && (
            <View style={[styles.details, { borderColor: theme.border }]}>
              <Line line={{ key: 'items', label: 'Items', amount: breakdown.itemsTotal }} />
              {chargeLines(bill, breakdown).map((line) => (
                <Line key={line.key} line={line} />
              ))}
              <Line line={{ key: 'total', label: 'Total', amount: breakdown.total }} strong />
            </View>
          )}
          {includesVat && (
            <AppText variant="muted">
              Item prices already include {formatPesos(breakdown.vat)} VAT.
            </AppText>
          )}
        </Animated.View>
      )}
    </View>
  );
}

function Line({ line, strong = false }: { line: BreakdownLine; strong?: boolean }) {
  const variant = strong ? 'strong' : 'body';
  return (
    <View style={styles.line}>
      <AppText variant={variant} style={styles.name}>
        {line.label}
      </AppText>
      <AppText variant={variant} style={styles.amount}>
        {formatPesos(line.amount)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  person: { gap: spacing.md },
  header: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  name: { flex: 1 },
  details: { gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  amount: { fontVariant: ['tabular-nums'] },
});
