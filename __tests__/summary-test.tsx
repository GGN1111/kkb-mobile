import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { chargeLines, itemLines } from '@/features/bill/breakdown-lines';
import { computeBill, type Bill, type BillSettings } from '@/lib/calc';
import { useBillStore } from '@/store/bill-store';
import { useLoadStatus } from '@/store/persistence';

const store = () => useBillStore.getState();
const bill = (): Bill => store().bill!;
const press = (label: string) => fireEvent.press(screen.getByRole('button', { name: label }));
const openSummary = () => renderRouter('./src/app', { initialUrl: '/bill/summary' });

/** The plan's example A: ₱4,480 shared by four, one PWD. */
beforeEach(() => {
  useLoadStatus.setState({ bill: 'ready', payment: 'ready' });
  store().startBill();
  ['Ana', 'Ben', 'Carlo'].forEach((name) => store().addPerson(name));
  store().addPerson('Dina', 'pwd');
  store().addItem({
    name: 'Boodle feast',
    unitPrice: 448000,
    quantity: 1,
    discountEligible: true,
    shares: Object.fromEntries(bill().people.map(({ id }) => [id, 1])),
  });
});

test('shows every total, and opens the math for one person', async () => {
  await openSummary();
  expect(screen.getAllByText('₱1,220.00')).toHaveLength(3);
  expect(screen.getByText('₱4,540.00')).toBeTruthy();
  expect(screen.queryByText('VAT exemption')).toBeNull();

  await press('Dina, PWD, ₱880.00');
  for (const text of [
    'Boodle feast (1 of 4 shares)',
    'VAT exemption',
    '-₱120.00',
    'Senior/PWD discount (20%)',
    '-₱200.00',
    'Service charge (10%)',
    '₱80.00',
  ]) {
    expect(screen.getByText(text)).toBeTruthy();
  }

  await press('Dina, PWD, ₱880.00');
  expect(screen.queryByText('VAT exemption')).toBeNull();
});

test('goes to the receipt card', async () => {
  await openSummary();
  await press('Next: Receipt card');
  expect(screen).toHavePathname('/bill/receipt');
});

test('blocks sharing while an item has nobody assigned', async () => {
  store().updateItem(bill().items[0]!.id, { shares: {} });
  await openSummary();
  await press('Next: Receipt card');
  expect(screen).toHavePathname('/bill/summary');
  expect(screen.getByText('Total so far')).toBeTruthy();
  await press('Choose who shared Boodle feast');
  expect(screen).toHavePathname('/bill/items');
});

describe('receipt check', () => {
  test('asks for the receipt total when it is missing', async () => {
    await openSummary();
    await press('Add receipt total');
    expect(screen).toHavePathname('/bill/charges');
  });

  test('confirms a match', async () => {
    store().setReceiptTotal(454000);
    await openSummary();
    expect(screen.getByText('✓ Matches the receipt')).toBeTruthy();
    expect(screen.queryByText('Undo rounding')).toBeNull();
  });

  test.each([
    ['more', 454050, '₱1,220.50', '₱4,540.50'],
    ['less', 453950, '₱1,219.50', '₱4,539.50'],
  ])('gives a small difference to one person: receipt is %s', async (direction, total, ben, sum) => {
    store().setReceiptTotal(total);
    await openSummary();
    expect(screen.getByText(`The receipt is ₱0.50 ${direction}`)).toBeTruthy();

    await press('Ben');
    expect(screen.getByText('✓ Matches the receipt')).toBeTruthy();
    expect(screen.getByText(ben)).toBeTruthy();
    expect(screen.getByText(sum)).toBeTruthy();

    await press('Undo rounding');
    expect(screen.getByText(`The receipt is ₱0.50 ${direction}`)).toBeTruthy();
    expect(bill().adjustment).toBeUndefined();
  });

  test('warns about a large difference without spreading it', async () => {
    store().setReceiptTotal(460000);
    await openSummary();
    expect(screen.getByText('⚠ The receipt is ₱60.00 more')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Ben' })).toBeNull();
    expect(screen.getAllByText('₱1,220.00')).toHaveLength(3);
    await press('Check items');
    expect(screen).toHavePathname('/bill/items');
  });
});

describe('the displayed lines always add up', () => {
  const vatModes: BillSettings['vatMode'][] = ['included', 'added', 'nonVat'];
  const charges: BillSettings['discountedServiceCharge'][] = [
    'afterDiscount',
    'beforeDiscount',
    'exempt',
  ];
  const cases = vatModes.flatMap((vatMode) => charges.map((charge) => [vatMode, charge] as const));

  test.each(cases)('VAT %s, Senior/PWD charge %s', (vatMode, discountedServiceCharge) => {
    const [ana, , , dina] = bill().people;
    store().addItem({
      name: 'Beer',
      unitPrice: 9533,
      quantity: 3,
      discountEligible: false,
      shares: { [ana!.id]: 1, [dina!.id]: 2 },
    });
    store().updateSettings({ vatMode, discountedServiceCharge });
    store().setAdjustment({ personId: dina!.id, amount: -7 });

    const sum = (lines: { amount: number }[]) => lines.reduce((total, line) => total + line.amount, 0);
    for (const person of computeBill(bill()).people) {
      expect(sum(itemLines(bill(), person))).toBe(person.itemsTotal);
      expect(person.itemsTotal + sum(chargeLines(bill(), person))).toBe(person.total);
    }
  });
});
