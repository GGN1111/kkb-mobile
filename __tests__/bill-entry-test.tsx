import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Alert } from 'react-native';

import { describeShares } from '@/features/bill/describe-shares';
import { computeBill, type Bill } from '@/lib/calc';
import { formatPercent, parsePercent } from '@/lib/percent';
import { useBillStore } from '@/store/bill-store';
import { useLoadStatus } from '@/store/persistence';

const store = () => useBillStore.getState();
const bill = (): Bill => store().bill!;
const press = (label: string) => fireEvent.press(screen.getByRole('button', { name: label }));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
const open = (initialUrl: string) => renderRouter('./src/app', { initialUrl });

beforeEach(() => {
  useBillStore.setState({ bill: null, trips: [] });
  useLoadStatus.setState({ bill: 'ready', payment: 'ready' });
  store().startBill();
});

function addPeople(...names: string[]) {
  names.forEach((name) => store().addPerson(name));
  return bill().people.map((person) => person.id);
}

function addItem(shares: Record<string, number> = {}) {
  store().addItem({ name: 'Sisig', unitPrice: 25000, quantity: 1, discountEligible: true, shares });
  return bill().items[0]!.id;
}

test("enters the plan's example A from start to finish", async () => {
  await open('/bill/people');
  for (const name of ['Ana', 'Ben', 'Carlo']) {
    await type("Who's splitting the bill?", name);
    await press('Add person');
  }
  // Left in the box on purpose: Next should still include Dina.
  await type("Who's splitting the bill?", 'Dina');
  await press('Next: Food');
  await fireEvent.press(screen.getByText('Add item'));

  await type('Item name', 'Boodle feast');
  await type('Price for one (₱)', '2,240');
  await press('Increase Quantity');
  await press('Everyone');
  await press('Save item');
  expect(screen).toHavePathname('/bill/items');
  // The subtotal is labeled with its real value even while it counts up.
  expect(screen.getByLabelText('₱4,480.00')).toBeTruthy();
  await waitFor(() => expect(screen.getAllByText('₱4,480.00')).toHaveLength(2));
  expect(screen.getByText('Everyone')).toBeTruthy();

  store().updatePerson(bill().people[3]!.id, { type: 'pwd' });
  await press('Next: Charges');
  await type('Total on the receipt (₱, optional)', '4,540.00');
  await press('Next: Summary');
  expect(screen).toHavePathname('/bill/summary');

  const result = computeBill(bill());
  expect(result.people.map((person) => person.total)).toEqual([122000, 122000, 122000, 88000]);
  expect(result.receiptCheck).toEqual({ difference: 0, status: 'match' });
});

describe('people', () => {
  test('rejects blank and repeated names', async () => {
    addPeople('Ana');
    await open('/bill/people');
    await press('Add person');
    expect(screen.getByText('Enter a name.')).toBeTruthy();
    await type("Who's splitting the bill?", ' ana ');
    await press('Next: Food');
    expect(screen.getByText(/already used/)).toBeTruthy();
    expect(screen).toHavePathname('/bill/people');
    expect(bill().people).toHaveLength(1);
  });

  test('sets a discount type and renames', async () => {
    addPeople('Ana');
    await open('/bill/people');
    expect(screen.queryByLabelText('Name of Ana')).toBeNull();
    await press('Edit Ana');
    await fireEvent.press(screen.getByLabelText('Discount for Ana: Senior'));
    await type('Name of Ana', 'Anna');
    expect(bill().people[0]).toMatchObject({ name: 'Anna', type: 'senior' });
    await type('Name of Anna', '');
    expect(bill().people[0]!.name).toBe('Anna');

    await press('Edit Anna, Senior');
    expect(screen.queryByLabelText('Name of Anna')).toBeNull();
    expect(screen.getByText('Senior')).toBeTruthy();
  });

  test('asks before removing someone who shared an item', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const [ana] = addPeople('Ana', 'Ben');
    addItem({ [ana!]: 1 });
    await open('/bill/people');
    await press('Edit Ben');
    await press('Remove Ben');
    expect(bill().people).toHaveLength(1);
    await press('Edit Ana');
    await press('Remove Ana');
    expect(alert).toHaveBeenCalledTimes(1);
    expect(bill().people).toHaveLength(1);
    alert.mockRestore();
  });
});

describe('items', () => {
  test('saves uneven shares and adds another', async () => {
    const [ana, ben] = addPeople('Ana', 'Ben');
    await open('/bill/item/new');
    await type('Price for one (₱)', '50');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Ana' }));
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Ben' }));
    await press('Increase shares for Ana');
    await press('Save and add another');

    expect(bill().items).toHaveLength(1);
    expect(bill().items[0]).toMatchObject({
      name: 'Item 1',
      unitPrice: 5000,
      shares: { [ana!]: 2, [ben!]: 1 },
    });
    expect(screen.getByText(/Saved Item 1/)).toBeTruthy();
    expect(screen.getByLabelText('Price for one (₱)').props.value).toBe('');
  });

  test('does not save without a valid price', async () => {
    addPeople('Ana');
    await open('/bill/item/new');
    await type('Price for one (₱)', '1.234');
    await press('Save item');
    expect(screen.getByText(/Enter a price/)).toBeTruthy();
    expect(bill().items).toEqual([]);
  });

  test('edits an item, and cancel keeps it unchanged', async () => {
    const [ana] = addPeople('Ana');
    const id = addItem({ [ana!]: 1 });
    await open(`/bill/item/${id}`);
    expect(screen.getByLabelText('Price for one (₱)').props.value).toBe('250.00');
    await type('Price for one (₱)', '300');
    await press('Cancel');
    expect(bill().items[0]!.unitPrice).toBe(25000);
  });

  test('deletes an item after confirming', async () => {
    const alert = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_title, _message, buttons) => buttons?.[1]?.onPress?.());
    addPeople('Ana');
    await open(`/bill/item/${addItem()}`);
    await press('Delete item');
    expect(bill().items).toEqual([]);
    expect(screen).toHavePathname('/bill/items');
    alert.mockRestore();
  });

  test('warns about items nobody is assigned to', async () => {
    addPeople('Ana');
    addItem();
    await open('/bill/items');
    expect(screen.getByText(/1 item has nobody assigned/)).toBeTruthy();
  });

  test('describes who shared', () => {
    const people = ['Ana', 'Ben', 'Carlo'].map((name) => ({ id: name, name, type: 'regular' as const }));
    expect(describeShares({}, people)).toBeNull();
    expect(describeShares({ Ana: 1, Ben: 1, Carlo: 1 }, people)).toBe('Everyone');
    expect(describeShares({ Ana: 1, Ben: 1 }, people)).toBe('Ana, Ben');
    expect(describeShares({ Ana: 2, Ben: 1 }, people)).toBe('Ana (2), Ben (1)');
    expect(describeShares({ Ana: 1 }, people.slice(0, 1))).toBe('Ana');
  });
});

describe('charges', () => {
  test('saves settings and blocks invalid input', async () => {
    addPeople('Ana');
    addItem();
    await open('/bill/charges');
    await fireEvent.press(screen.getByRole('radio', { name: 'Full menu price' }));
    await type('Service charge (%)', '7.5');
    expect(bill().settings).toMatchObject({ serviceChargeBase: 'menuPrice', serviceChargeRate: 750 });
    expect(screen.queryByText('Service charge for Senior/PWD')).toBeNull();

    await type('Service charge (%)', '101');
    await press('Next: Summary');
    expect(screen.getByText(/percent from 0 to 100/)).toBeTruthy();
    expect(screen).toHavePathname('/bill/charges');
  });

  test('an unreadable receipt total is not kept', async () => {
    addPeople('Ana');
    await open('/bill/charges');
    await type('Total on the receipt (₱, optional)', '500');
    expect(bill().receiptTotal).toBe(50000);
    await type('Total on the receipt (₱, optional)', '500.123');
    expect(bill().receiptTotal).toBeUndefined();
  });

  test.each([
    ['10', 1000],
    ['7.5', 750],
    ['0', 0],
    ['100', 10000],
    ['100.01', null],
    ['', null],
    ['-1', null],
    ['abc', null],
  ])('reads %j percent', (input, expected) => {
    expect(parsePercent(input)).toBe(expected);
  });

  test('formats percents', () => {
    expect([1000, 750, 0, 1225].map(formatPercent)).toEqual(['10', '7.5', '0', '12.25']);
  });
});

test('returns home when there is no bill, and to the list for an unknown item', async () => {
  await open('/bill/item/missing');
  expect(screen).toHavePathname('/bill/items');
  useBillStore.setState({ bill: null });
  await open('/bill/charges');
  expect(screen).toHavePathname('/');
});
