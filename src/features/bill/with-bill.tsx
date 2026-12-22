import { Redirect } from 'expo-router';
import type { ComponentType } from 'react';

import type { Bill } from '@/lib/calc';
import { useBillStore } from '@/store/bill-store';

/** Gives a screen the current bill, or returns home when there is none. */
export function withBill(Screen: ComponentType<{ bill: Bill }>) {
  return function BillGate() {
    const bill = useBillStore((state) => state.bill);
    return bill ? <Screen bill={bill} /> : <Redirect href="/" />;
  };
}
