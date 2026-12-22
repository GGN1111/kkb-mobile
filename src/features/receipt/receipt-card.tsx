import type { Ref } from 'react';
import { Image, StyleSheet, Text, View, type TextProps } from 'react-native';

import { chargeLines, itemLines } from '@/features/bill/breakdown-lines';
import type { Bill, BillResult, PersonBreakdown } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { palettes, spacing } from '@/theme';

/** Always light, so the shared image looks the same for everyone and the QR scans. */
const colors = palettes.light;

interface Props {
  ref: Ref<React.ComponentRef<typeof View>>;
  bill: Bill;
  result: BillResult;
  showDetails: boolean;
  payTo: string;
  qrUri: string | null;
  /** Called when the QR image has loaded or failed, so the card is safe to capture. */
  onQrSettled: () => void;
}

export function ReceiptCard(props: Props) {
  const { ref, bill, result, showDetails, payTo, qrUri, onQrSettled } = props;
  return (
    // collapsable keeps this view in the native tree on Android, so it can be captured.
    <View ref={ref} collapsable={false} style={styles.card}>
      <View>
        <CardText style={styles.title}>{bill.restaurant.trim() || 'Our bill'}</CardText>
        <CardText style={styles.muted}>{formatDate(bill.createdAt)}</CardText>
      </View>
      <View style={styles.section}>
        {result.people.map((breakdown, index) => (
          <View key={breakdown.personId}>
            <View style={styles.row}>
              <CardText style={[styles.strong, styles.name]}>{bill.people[index]?.name}</CardText>
              <CardText style={styles.strong}>{formatPesos(breakdown.total)}</CardText>
            </View>
            {showDetails && <CardText style={styles.muted}>{describe(bill, breakdown)}</CardText>}
          </View>
        ))}
      </View>
      <View style={[styles.section, styles.row]}>
        <CardText style={styles.total}>Total</CardText>
        <CardText style={styles.total}>{formatPesos(result.total)}</CardText>
      </View>
      {(payTo !== '' || qrUri) && (
        <View style={[styles.section, styles.payment]}>
          <CardText style={styles.strong}>{payTo ? `Pay to ${payTo}` : 'Scan to pay'}</CardText>
          {qrUri && (
            <Image
              source={{ uri: qrUri }}
              accessibilityLabel="Payment QR"
              resizeMode="contain"
              onLoad={onQrSettled}
              onError={onQrSettled}
              style={styles.qr}
            />
          )}
        </View>
      )}
      <CardText style={[styles.muted, styles.footer]}>Estimated with KKB</CardText>
    </View>
  );
}

/** Ignores the phone's text size, so the shared image has a predictable layout. */
function CardText({ style, ...props }: TextProps) {
  return <Text allowFontScaling={false} {...props} style={[styles.text, style]} />;
}

function describe(bill: Bill, breakdown: PersonBreakdown): string {
  const items = itemLines(bill, breakdown).map(({ label }) => label);
  if (items.length === 0) return 'No items';
  const charges = chargeLines(bill, breakdown).map(
    ({ label, amount }) => `${label} ${formatPesos(amount)}`,
  );
  return [items.join(', '), `Items ${formatPesos(breakdown.itemsTotal)}`, ...charges].join('\n');
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-PH', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.md, backgroundColor: '#FFFFFF' },
  section: {
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  name: { flex: 1 },
  text: { fontSize: 16, color: colors.text },
  title: { fontSize: 22, fontWeight: '700' },
  strong: { fontWeight: '600' },
  total: { fontSize: 20, fontWeight: '700' },
  muted: { fontSize: 13, lineHeight: 18, color: colors.textMuted },
  payment: { alignItems: 'center' },
  qr: { width: 240, height: 240 },
  footer: { textAlign: 'center' },
});
