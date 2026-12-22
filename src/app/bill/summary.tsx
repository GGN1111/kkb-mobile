import { useRouter } from 'expo-router';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { PersonSummary } from '@/features/bill/person-summary';
import { ProblemsCard } from '@/features/bill/problems-card';
import { ReceiptCheckCard } from '@/features/bill/receipt-check-card';
import { TotalBand } from '@/features/bill/total-band';
import { withBill } from '@/features/bill/with-bill';
import { computeBill, type Bill } from '@/lib/calc';

function SummaryScreen({ bill }: { bill: Bill }) {
  const router = useRouter();
  const result = computeBill(bill);
  const hasProblems = result.problems.length > 0;

  return (
    <Screen
      footer={
        <Button
          label="Next: Receipt card"
          disabled={hasProblems}
          onPress={() => router.push('/bill/receipt')}
        />
      }>
      <TotalBand label={hasProblems ? 'Total so far' : 'Bill total'} result={result} />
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

export default withBill(SummaryScreen);
