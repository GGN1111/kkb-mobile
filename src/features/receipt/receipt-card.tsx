import type { Ref } from 'react';
import { Image, StyleSheet, Text, View, type TextProps } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Avatar } from '@/components/avatar';
import { FoodArt } from '@/components/food-art';
import { chargeLines, itemLines, type BreakdownLine } from '@/features/bill/breakdown-lines';
import type { Bill, BillResult, PersonBreakdown } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { brand, displayFont, palettes, spacing } from '@/theme';

/** Always light, so the shared image looks the same for everyone and the QR scans. */
const colors = palettes.light;
const THEME_NAME = 'Barkada Food Trip';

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
  const restaurant = bill.restaurant.trim();
  const date = formatDate(bill.createdAt);

  return (
    // collapsable keeps this view in the native tree on Android, so it can be captured.
    <View ref={ref} collapsable={false} style={styles.card}>
      <View style={styles.header}>
        <FoodArt />
        <View>
          <CardText style={styles.title}>{restaurant || THEME_NAME}</CardText>
          <CardText style={styles.subtitle}>
            {restaurant ? `${THEME_NAME} · ${date}` : date}
          </CardText>
        </View>
      </View>
      <TornEdge />

      <View style={styles.people}>
        {result.people.map((breakdown, index) => {
          const name = bill.people[index]?.name ?? '';
          return (
            <View key={breakdown.personId} style={styles.person}>
              <Avatar name={name} index={index} size={36} />
              <View style={styles.fill}>
                <View style={[styles.row, styles.personRow]}>
                  <CardText style={[styles.fill, styles.name]}>{name}</CardText>
                  <CardText style={styles.amount}>{formatPesos(breakdown.total)}</CardText>
                </View>
                {showDetails && <Details bill={bill} breakdown={breakdown} />}
              </View>
            </View>
          );
        })}
      </View>

      <View style={[styles.row, styles.total]}>
        <CardText style={styles.totalLabel}>Total</CardText>
        <CardText style={styles.totalAmount}>{formatPesos(result.total)}</CardText>
      </View>

      {(payTo !== '' || qrUri) && (
        <View style={styles.payment}>
          <CardText style={styles.payTo}>{payTo ? `Pay to ${payTo}` : 'Scan to pay'}</CardText>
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
      <CardText style={styles.footer}>Split with KKB. Amounts are estimates.</CardText>
    </View>
  );
}

function Details({ bill, breakdown }: { bill: Bill; breakdown: PersonBreakdown }) {
  const lines: BreakdownLine[] = [...itemLines(bill, breakdown), ...chargeLines(bill, breakdown)];
  return (
    <View style={styles.details}>
      {lines.length === 0 && <CardText style={styles.detail}>No items</CardText>}
      {lines.map(({ key, label, amount }) => (
        <View key={key} style={styles.row}>
          <CardText style={[styles.fill, styles.detail]}>{label}</CardText>
          <CardText style={styles.detail}>{formatPesos(amount)}</CardText>
        </View>
      ))}
    </View>
  );
}

/** The zigzag of a receipt torn off the roll. */
function TornEdge() {
  const teeth = 24;
  const path = Array.from({ length: teeth }, (_, tooth) => `L${tooth * 10 + 5} 8L${tooth * 10 + 10} 0`);
  return (
    <Svg width="100%" height={9} viewBox={`0 0 ${teeth * 10} 8`} preserveAspectRatio="none">
      <Path d={`M0 0${path.join('')}Z`} fill={brand.leaf} />
    </Svg>
  );
}

/** Ignores the phone's text size, so the shared image has a predictable layout. */
function CardText({ style, ...props }: TextProps) {
  return <Text allowFontScaling={false} {...props} style={[styles.text, style]} />;
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-PH', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF' },
  header: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
    backgroundColor: brand.leaf,
  },
  text: { fontSize: 16, color: colors.text },
  title: { fontFamily: displayFont, fontSize: 30, lineHeight: 38, color: brand.onLeaf },
  subtitle: { fontSize: 14, lineHeight: 20, color: brand.onLeafMuted },
  people: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, gap: spacing.lg },
  person: { flexDirection: 'row', gap: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  personRow: { minHeight: 36, alignItems: 'center' },
  fill: { flex: 1 },
  name: { fontSize: 17, fontWeight: '600' },
  amount: { fontFamily: displayFont, fontSize: 21, lineHeight: 28 },
  details: { gap: 2, paddingTop: 2 },
  detail: { fontSize: 13, lineHeight: 18, color: colors.textMuted },
  total: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: brand.mango,
  },
  totalLabel: { fontFamily: displayFont, fontSize: 20, lineHeight: 28, color: brand.onMango },
  totalAmount: { fontFamily: displayFont, fontSize: 28, lineHeight: 36, color: brand.onMango },
  payment: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.lg },
  payTo: { fontFamily: displayFont, fontSize: 20, lineHeight: 28 },
  qr: { width: 240, height: 240 },
  footer: {
    padding: spacing.lg,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    color: colors.textMuted,
  },
});
