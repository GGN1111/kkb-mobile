import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { PersonSummary } from '@/features/bill/person-summary';
import { ProblemsCard } from '@/features/bill/problems-card';
import { ReceiptCheckCard } from '@/features/bill/receipt-check-card';
import { withBill } from '@/features/bill/with-bill';
import { computeBill, type Bill } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { spacing } from '@/theme';

function SummaryScreen({ bill }: { bill: Bill }) {
  const router = useRouter();
  const result = computeBill(bill);
  const hasProblems = result.problems.length > 0;

  return (
    <Screen description="What each person owes.">
      {hasProblems ? (
        <ProblemsCard bill={bill} problems={result.problems} />
      ) : (
        <ReceiptCheckCard bill={bill} result={result} />
      )}
      {result.people.map((breakdown, index) => {
        const person = bill.people[index];
        return (
          person && (
            <PersonSummary key={person.id} bill={bill} person={person} breakdown={breakdown} />
          )
        );
      })}
      <View style={styles.total}>
        <AppText variant="heading">{hasProblems ? 'Total so far' : 'Bill total'}</AppText>
        <AppText variant="heading" accessibilityRole="text">
          {formatPesos(result.total)}
        </AppText>
      </View>
      <AppText variant="muted">
        This is an estimate. Restaurants can compute discounts and service charge differently.
      </AppText>
      <Button
        label="Next: Receipt card"
        disabled={hasProblems}
        onPress={() => router.push('/bill/receipt')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  total: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
});

export default withBill(SummaryScreen);
