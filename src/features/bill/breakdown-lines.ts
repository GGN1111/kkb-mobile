import type { Bill, PersonBreakdown } from '@/lib/calc';
import type { Centavos } from '@/lib/money';
import { formatPercent } from '@/lib/percent';

export interface BreakdownLine {
  key: string;
  label: string;
  amount: Centavos;
}

/** What this person had, at menu prices. These sum to the person's items total. */
export function itemLines(bill: Bill, person: PersonBreakdown): BreakdownLine[] {
  return person.itemShares.flatMap(({ itemId, amount }) => {
    const item = bill.items.find(({ id }) => id === itemId);
    if (!item) return [];
    const totalWeight = Object.values(item.shares).reduce((sum, weight) => sum + weight, 0);
    const weight = item.shares[person.personId] ?? 0;
    const isShared = weight !== totalWeight;
    return [
      {
        key: itemId,
        label: isShared ? `${item.name} (${weight} of ${totalWeight} shares)` : item.name,
        amount,
      },
    ];
  });
}

/** Everything applied after the items. The items total plus these lines equals the person's total. */
export function chargeLines(bill: Bill, person: PersonBreakdown): BreakdownLine[] {
  const { vatMode, serviceChargeRate } = bill.settings;
  const lines = [
    { key: 'vatRemoved', label: 'VAT exemption', amount: -person.vatRemoved },
    { key: 'vat', label: 'VAT (12%)', amount: vatMode === 'added' ? person.vat : 0 },
    { key: 'discount', label: 'Senior/PWD discount (20%)', amount: -person.discount },
    {
      key: 'serviceCharge',
      label: `Service charge (${formatPercent(serviceChargeRate)}%)`,
      amount: person.serviceCharge,
    },
    { key: 'adjustment', label: 'Receipt rounding', amount: person.adjustment },
  ];
  return lines.filter(({ amount }) => amount !== 0);
}
