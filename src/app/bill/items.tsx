import { Link, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';
import { describeShares } from '@/features/bill/describe-shares';
import { withBill } from '@/features/bill/with-bill';
import { itemsSubtotal, itemTotal, type Bill, type Item } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { spacing } from '@/theme';

function ItemsScreen({ bill }: { bill: Bill }) {
  const router = useRouter();
  const { items, people } = bill;
  const unassigned = items.filter((item) => !describeShares(item.shares, people)).length;

  return (
    <Screen description="What did everyone order?">
      {items.map((item) => (
        <ItemRow key={item.id} item={item} sharers={describeShares(item.shares, people)} />
      ))}
      <LinkButton href="/bill/item/new" label="Add item" variant="secondary" />
      <View style={styles.row}>
        <AppText variant="heading">Subtotal</AppText>
        <AppText variant="heading" accessibilityRole="text">
          {formatPesos(itemsSubtotal(items))}
        </AppText>
      </View>
      {unassigned > 0 && (
        <AppText variant="danger">
          {unassigned === 1 ? '1 item has' : `${unassigned} items have`} nobody assigned. Tap it to
          choose who shared it.
        </AppText>
      )}
      <Button
        label="Next: Charges"
        disabled={items.length === 0}
        onPress={() => router.push('/bill/charges')}
      />
    </Screen>
  );
}

function ItemRow({ item, sharers }: { item: Item; sharers: string | null }) {
  const total = formatPesos(itemTotal(item));
  return (
    <Link href={{ pathname: '/bill/item/[id]', params: { id: item.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${item.name}, ${total}, ${sharers ?? 'nobody assigned'}`}>
        <Card>
          <View style={styles.row}>
            <AppText variant="strong" style={styles.name}>
              {item.name}
            </AppText>
            <AppText variant="strong">{total}</AppText>
          </View>
          {item.quantity > 1 && (
            <AppText variant="muted">
              {item.quantity} × {formatPesos(item.unitPrice)}
            </AppText>
          )}
          {sharers ? (
            <AppText variant="muted">{sharers}</AppText>
          ) : (
            <AppText variant="danger">⚠ Nobody assigned</AppText>
          )}
        </Card>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  name: { flexShrink: 1 },
});

export default withBill(ItemsScreen);
