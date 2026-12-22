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
  useBillStore.setState({ bill: null, trips: [] });
  if (saved === null) await AsyncStorage.removeItem('kkb-bill');
  else await AsyncStorage.setItem('kkb-bill', saved);
  useLoadStatus.setState({ bill: 'loading' });
  await useBillStore.persist.rehydrate();
}

beforeEach(() => {
  useBillStore.setState({ bill: null, trips: [] });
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

describe('past trips', () => {
  test('starting a new bill keeps the unfinished one', () => {
    const old = bill();
    store().startBill();
    expect(bill().id).not.toBe(old.id);
    expect(bill()).toMatchObject({ people: [], items: [] });
    expect(store().trips).toEqual([{ bill: old, isDone: false }]);
  });

  test('an empty bill is not kept', () => {
    store().finishBill();
    store().startBill();
    store().startBill();
    expect(store().trips).toHaveLength(1);
  });

  test('finished and unfinished trips survive a force-close', async () => {
    store().finishBill();
    store().startBill();
    store().addPerson('Carlo');
    store().startBill();
    const { trips } = store();
    expect(trips.map(({ isDone }) => isDone).sort()).toEqual([false, true]);

    await relaunch();
    expect(store().trips).toEqual(trips);
  });

  test('opening a trip swaps it with the current bill', () => {
    const first = bill();
    store().finishBill();
    store().startBill();
    store().addPerson('Carlo');
    const second = bill();

    store().openTrip(first.id);
    expect(bill()).toEqual(first);
    expect(store().trips).toEqual([{ bill: second, isDone: false }]);
  });

  test('stay sorted by bill date, newest first', () => {
    const trip = (id: string, createdAt: string) => ({
      bill: { ...bill(), id, createdAt },
      isDone: true,
    });
    const older = trip('older', '2020-01-01T00:00:00.000Z');
    const newer = trip('newer', '2099-01-01T00:00:00.000Z');
    useBillStore.setState({ trips: [newer, older] });
    const { id } = bill();
    store().finishBill();
    expect(store().trips.map((entry) => entry.bill.id)).toEqual(['newer', id, 'older']);
  });

  test('removes only the chosen trip', () => {
    const first = bill().id;
    store().finishBill();
    store().startBill();
    store().addPerson('Carlo');
    const second = bill().id;
    store().finishBill();
    store().removeTrip(first);
    expect(store().trips.map((entry) => entry.bill.id)).toEqual([second]);
  });

  test('a bill saved before this feature still opens', async () => {
    const saved = bill();
    useBillStore.setState({ bill: null, trips: [] });
    await AsyncStorage.setItem('kkb-bill', JSON.stringify({ state: { bill: saved }, version: 1 }));
    await useBillStore.persist.rehydrate();
    expect(bill()).toEqual(saved);
    expect(store().trips).toEqual([]);
  });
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
  usePaymentStore.getState().updateProfile({ displayName: 'Ana', qrFileName: 'qr.png' });
  store().startBill();
  expect(JSON.parse((await AsyncStorage.getItem('kkb-payment'))!)).toEqual({
    state: { displayName: 'Ana', qrFileName: 'qr.png' },
    version: 1,
  });
});
