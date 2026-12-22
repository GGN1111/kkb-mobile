import AsyncStorage from '@react-native-async-storage/async-storage';

import { useBillStore } from '@/store/bill-store';
import { usePaymentStore } from '@/store/payment-store';
import { useLoadStatus } from '@/store/persistence';

const store = () => useBillStore.getState();
const bill = () => {
  const current = store().bill;
  if (!current) throw new Error('No bill');
  return current;
};

/** Simulates a force-close: memory is lost, storage is kept, then the app loads again. */
async function relaunch() {
  const saved = await AsyncStorage.getItem('kkb-bill');
  useBillStore.setState({ bill: null });
  if (saved === null) await AsyncStorage.removeItem('kkb-bill');
  else await AsyncStorage.setItem('kkb-bill', saved);
  useLoadStatus.setState({ bill: 'loading' });
  await useBillStore.persist.rehydrate();
}

beforeEach(() => {
  store().startBill();
  store().addPerson('Ana');
  store().addPerson('Ben', 'senior');
  const [ana, ben] = bill().people;
  store().addItem({
    name: 'Sisig',
    unitPrice: 25000,
    quantity: 1,
    discountEligible: true,
    shares: { [ana!.id]: 1, [ben!.id]: 1 },
  });
});

test('an unfinished bill survives a force-close', async () => {
  store().setRestaurant('Manam');
  store().updateSettings({ vatMode: 'added' });
  store().setReceiptTotal(27500);
  store().setAdjustment({ personId: bill().people[0]!.id, amount: 5 });
  const before = bill();

  await relaunch();

  expect(useLoadStatus.getState().bill).toBe('ready');
  expect(bill()).toEqual(before);
  expect(bill()).not.toBe(before);
});

test('starting a new bill replaces the old one', () => {
  const oldId = bill().id;
  store().startBill();
  expect(bill().id).not.toBe(oldId);
  expect(bill()).toMatchObject({ people: [], items: [] });
});

test('removing a person removes their shares', () => {
  const [ana, ben] = bill().people;
  store().removePerson(ana!.id);
  expect(bill().people).toEqual([ben]);
  expect(bill().items[0]!.shares).toEqual({ [ben!.id]: 1 });
});

test('updates and removes only the chosen entry', () => {
  const [ana, ben] = bill().people;
  store().updatePerson(ana!.id, { name: 'Anna', type: 'pwd' });
  expect(bill().people).toEqual([{ id: ana!.id, name: 'Anna', type: 'pwd' }, ben]);

  store().updateItem(bill().items[0]!.id, { quantity: 3 });
  expect(bill().items[0]).toMatchObject({ name: 'Sisig', quantity: 3 });
  store().removeItem(bill().items[0]!.id);
  expect(bill().items).toEqual([]);
});

test('any edit that can change totals clears the adjustment', () => {
  const personId = bill().people[0]!.id;
  const itemId = bill().items[0]!.id;
  const edits = [
    () => store().addPerson('Carlo'),
    () => store().updatePerson(personId, { type: 'pwd' }),
    () => store().updateItem(itemId, { quantity: 2 }),
    () => store().updateSettings({ serviceChargeRate: 500 }),
    () => store().setReceiptTotal(100),
    () => store().removeItem(itemId),
    () => store().removePerson(personId),
  ];
  for (const edit of edits) {
    store().setAdjustment({ personId, amount: 5 });
    edit();
    expect(bill().adjustment).toBeUndefined();
  }

  store().setAdjustment({ personId, amount: 5 });
  store().setRestaurant('Manam');
  expect(bill().adjustment).toEqual({ personId, amount: 5 });
});

test.each([
  ['damaged', '{"state":'],
  ['from an unknown version', '{"state":{"bill":null},"version":99}'],
])('saved data that is %s is reported and left untouched', async (_reason, saved) => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  await AsyncStorage.setItem('kkb-bill', saved);
  await useBillStore.persist.rehydrate();

  expect(useLoadStatus.getState().bill).toBe('failed');
  expect(await AsyncStorage.getItem('kkb-bill')).toBe(saved);
  expect(warn).toHaveBeenCalled();
  warn.mockRestore();
});

test('the payment profile is saved separately from the bill', async () => {
  usePaymentStore.getState().updateProfile({ displayName: 'Ana', qrImageUri: 'file:///qr.png' });
  store().startBill();
  expect(JSON.parse((await AsyncStorage.getItem('kkb-payment'))!)).toEqual({
    state: { displayName: 'Ana', qrImageUri: 'file:///qr.png' },
    version: 1,
  });
});
