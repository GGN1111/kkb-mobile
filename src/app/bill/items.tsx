import { Link, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { ButtonRow } from '@/components/button-row';
import { CountingAmount } from '@/components/counting-amount';
import { EmptyState } from '@/components/empty-state';
import { LinkButton } from '@/components/link-button';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { describeShares } from '@/features/bill/describe-shares';
import { DishPicture } from '@/features/bill/dish-picture';
import { withBill } from '@/features/bill/with-bill';
import { itemsSubtotal, itemTotal, type Bill, type Item } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { spacing } from '@/theme';

const MAX_AVATARS = 6;

function ItemsScreen({ bill }: { bill: Bill }) {
  const router = useRouter();
  const { items, people } = bill;
  const unassigned = items.filter((item) => !describeShares(item.shares, people)).length;

  return (
    <Screen
      footer={
        <>
          {items.length > 0 && (
            <View style={styles.row}>
              <AppText variant="strong">Subtotal</AppText>
              <CountingAmount value={itemsSubtotal(items)} />
            </View>
          )}
          <ButtonRow>
            <LinkButton href="/bill/item/new" label="Add item" variant="accent" plus />
            {items.length > 0 && (
              <Button label="Next: Charges" onPress={() => router.push('/bill/charges')} />
            )}
          </ButtonRow>
        </>
      }>
      {unassigned > 0 && (
        <Notice tone="warn">
          <AppText>
            {unassigned === 1 ? '1 item has' : `${unassigned} items have`} nobody assigned. Tap it
            to choose who shared it.
          </AppText>
        </Notice>
      )}
      {items.length === 0 ? (
        <EmptyState
          title="Ano'ng in-order n'yo?"
          message="Add each dish from the receipt, then choose who shared it."
        />
      ) : (
        // Dishes are added while the item editor is still closing.
        <Sheet enterDelay={250}>
          {items.map((item) => (
            <ItemRow key={item.id} item={item} bill={bill} />
          ))}
        </Sheet>
      )}
    </Screen>
  );
}

function ItemRow({ item, bill }: { item: Item; bill: Bill }) {
  const sharers = describeShares(item.shares, bill.people);
  const total = formatPesos(itemTotal(item));
  const avatars = bill.people.flatMap((person, index) =>
    item.shares[person.id] === undefined ? [] : [{ person, index }],
  );

  return (
    <Link href={{ pathname: '/bill/item/[id]', params: { id: item.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${item.name}, ${total}, ${sharers ?? 'nobody assigned'}`}>
        <View style={styles.itemRow}>
          <DishPicture name={item.name} />
          <View style={styles.item}>
            <View style={styles.row}>
              <AppText variant="strong" style={styles.name}>
                {item.name}
              </AppText>
              <AppText variant="amount">{total}</AppText>
            </View>
            {item.quantity > 1 && (
              <AppText variant="muted">
                {item.quantity} × {formatPesos(item.unitPrice)}
              </AppText>
            )}
            {sharers ? (
              <View style={styles.sharers}>
                <View style={styles.avatars}>
                  {avatars.slice(0, MAX_AVATARS).map(({ person, index }) => (
                    <Avatar key={person.id} name={person.name} index={index} size={26} />
                  ))}
                </View>
                <AppText variant="muted" style={styles.name}>
                  {sharers}
                </AppText>
              </View>
            ) : (
              <AppText variant="danger">⚠ Nobody assigned</AppText>
            )}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  itemRow: { flexDirection: 'row', gap: 12 },
  item: { flex: 1, gap: spacing.xs },
  name: { flexShrink: 1 },
  // A long list of names moves below the avatars instead of squeezing beside them.
  sharers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.sm,
    rowGap: spacing.xs,
  },
  avatars: { flexDirection: 'row', gap: 3 },
});

export default withBill(ItemsScreen);
