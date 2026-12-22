import { Redirect } from 'expo-router';

import { Button } from '@/components/button';
import { withBill } from '@/features/bill/with-bill';
import { ShareScreen } from '@/features/receipt/share-screen';
import { computeBill, type Bill } from '@/lib/calc';
import { useBillStore } from '@/store/bill-store';

function ReceiptScreen({ bill }: { bill: Bill }) {
  const finishBill = useBillStore((state) => state.finishBill);
  if (computeBill(bill).problems.length > 0) return <Redirect href="/bill/summary" />;

  // Finishing leaves no current bill, which returns home.
  return <ShareScreen bill={bill} action={<Button label="Done" onPress={finishBill} />} />;
}

export default withBill(ReceiptScreen);
