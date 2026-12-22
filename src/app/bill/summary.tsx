import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { PersonSummary } from '@/features/bill/person-summary';
import { ProblemsCard } from '@/features/bill/problems-card';
import { ReceiptCheckCard } from '@/features/bill/receipt-check-card';
import { withBill } from '@/features/bill/with-bill';
import { computeBill, type Bill } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { fontSize, spacing } from '@/theme';

function SummaryScreen({ bill }: { bill: Bill }) {
  const router = useRouter();
  const result = computeBill(bill);
  const hasProblems = result.problems.length > 0;

  return (
    <Screen
      footer={
        <>
          <View style={styles.total}>
            <AppText variant="strong">{hasProblems ? 'Total so far' : 'Bill total'}</AppText>
            <AppText variant="amount" style={styles.totalAmount}>
              {formatPesos(result.total)}
            </AppText>
          </View>
          <Button
            label="Next: Receipt card"
            disabled={hasProblems}
            onPress={() => router.push('/bill/receipt')}
          />
        </>
      }>
      {hasProblems ? (
        <ProblemsCard bill={bill} problems={result.problems} />
      ) : (
        <ReceiptCheckCard bill={bill} result={result} />
      )}
      <Sheet>
        {bill.people.map((person, index) => {
          const breakdown = result.people[index];
          return (
            breakdown && (
              <PersonSummary
                key={person.id}
                bill={bill}
                person={person}
                index={index}
                breakdown={breakdown}
              />
            )
          );
        })}
      </Sheet>
      <AppText variant="muted">
        This is an estimate. Restaurants can compute discounts and service charge differently.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  total: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  totalAmount: { fontSize: fontSize.title, lineHeight: 34 },
});

export default withBill(SummaryScreen);
