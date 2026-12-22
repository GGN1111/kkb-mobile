import { useRouter } from 'expo-router';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import type { Bill, BillProblem } from '@/lib/calc';

/** Lists what must be fixed before the bill can be shared. */
export function ProblemsCard({ bill, problems }: { bill: Bill; problems: BillProblem[] }) {
  const router = useRouter();
  return (
    <Notice tone="warn">
      <AppText variant="strong">⚠ Fix these before sharing</AppText>
      {problems.map((problem) => {
        const { message, route } = explain(problem, bill);
        return (
          <Button
            key={'itemId' in problem ? problem.itemId : problem.code}
            label={message}
            variant="secondary"
            onPress={() => router.dismissTo(route)}
          />
        );
      })}
    </Notice>
  );
}

function explain(problem: BillProblem, bill: Bill) {
  const itemName = (id: string) => bill.items.find((item) => item.id === id)?.name ?? 'An item';
  switch (problem.code) {
    case 'noPeople':
      return { message: 'Add at least one person', route: '/bill/people' } as const;
    case 'noItems':
      return { message: 'Add at least one item', route: '/bill/items' } as const;
    case 'itemUnassigned':
      return {
        message: `Choose who shared ${itemName(problem.itemId)}`,
        route: '/bill/items',
      } as const;
    case 'itemInvalid':
      return {
        message: `Check the price of ${itemName(problem.itemId)}`,
        route: '/bill/items',
      } as const;
    case 'settingsInvalid':
      return { message: 'Check the service charge', route: '/bill/charges' } as const;
    case 'receiptTotalInvalid':
    case 'adjustmentInvalid':
      return { message: 'Enter the receipt total again', route: '/bill/charges' } as const;
  }
}
