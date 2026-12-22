import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ButtonRow } from '@/components/button-row';
import { Notice } from '@/components/notice';
import type { Bill, BillResult } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { useBillStore } from '@/store/bill-store';
import { spacing } from '@/theme';

/** Compares the computed total with the paper receipt. */
export function ReceiptCheckCard({ bill, result }: { bill: Bill; result: BillResult }) {
  const router = useRouter();
  const setAdjustment = useBillStore((state) => state.setAdjustment);
  const { receiptCheck } = result;
  const openCharges = () => router.dismissTo('/bill/charges');

  if (!receiptCheck) {
    return (
      <Notice tone="info">
        <AppText>Add the total printed on the receipt to check that everything matches.</AppText>
        <Button label="Add receipt total" variant="secondary" onPress={openCharges} />
      </Notice>
    );
  }

  const { difference, status } = receiptCheck;
  const nameOf = (id: string) => bill.people.find((person) => person.id === id)?.name;

  if (status === 'match') {
    const { adjustment } = bill;
    return (
      <Notice tone="ok">
        <AppText variant="strong">✓ Matches the receipt</AppText>
        {adjustment && (
          <>
            <AppText variant="muted">
              Includes {formatPesos(adjustment.amount)} of rounding for {nameOf(adjustment.personId)}
              .
            </AppText>
            <Button
              label="Undo rounding"
              variant="secondary"
              onPress={() => setAdjustment(undefined)}
            />
          </>
        )}
      </Notice>
    );
  }

  const gap = formatPesos(Math.abs(difference));
  const direction = difference > 0 ? 'more' : 'less';

  if (status === 'rounding') {
    return (
      <Notice tone="warn">
        <AppText variant="strong">
          The receipt is {gap} {direction}
        </AppText>
        <AppText>This is probably rounding. Choose who takes the difference:</AppText>
        <View style={styles.names}>
          {result.people
            .filter((person) => person.total + difference >= 0)
            .map(({ personId }) => (
              <Button
                key={personId}
                label={nameOf(personId) ?? ''}
                variant="secondary"
                onPress={() => setAdjustment({ personId, amount: difference })}
              />
            ))}
        </View>
      </Notice>
    );
  }

  return (
    <Notice tone="warn">
      <AppText variant="strong">
        ⚠ The receipt is {gap} {direction}
      </AppText>
      <AppText>
        Check for a missing or mistyped item first. If the items are right, try the other VAT and
        service charge options.
      </AppText>
      <ButtonRow>
        <Button
          label="Check items"
          variant="secondary"
          onPress={() => router.dismissTo('/bill/items')}
        />
        <Button label="Check charges" variant="secondary" onPress={openCharges} />
      </ButtonRow>
    </Notice>
  );
}

const styles = StyleSheet.create({
  names: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
