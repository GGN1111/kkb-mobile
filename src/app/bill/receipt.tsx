import { Redirect } from 'expo-router';

import { Button } from '@/components/button';
import { withBill } from '@/features/bill/with-bill';
import { ShareScreen } from '@/features/receipt/share-screen';
import { computeBill, type Bill } from '@/lib/calc';
import { haptics } from '@/lib/haptics';
import { useBillStore } from '@/store/bill-store';

function ReceiptScreen({ bill }: { bill: Bill }) {
  const finishBill = useBillStore((state) => state.finishBill);
  if (computeBill(bill).problems.length > 0) return <Redirect href="/bill/summary" />;

  const finish = () => {
    haptics.done();
    // This leaves no current bill, which returns home.
    finishBill();
  };

  return <ShareScreen bill={bill} action={<Button label="Done" onPress={finish} />} />;
}

export default withBill(ReceiptScreen);
