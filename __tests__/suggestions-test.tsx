import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as Haptics from 'expo-haptics';

import { suggestPeople } from '@/features/bill/suggest-people';
import type { DinerType, Person } from '@/lib/calc';
import { useBillStore } from '@/store/bill-store';
import { useLoadStatus } from '@/store/persistence';

jest.mock('expo-haptics', () => ({
  ...jest.requireActual('expo-haptics'),
  selectionAsync: jest.fn(() => Promise.reject(new Error('no vibration'))),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
}));

const store = () => useBillStore.getState();
const names = () => store().bill!.people.map(({ name, type }) => `${name}:${type}`);
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

type Guest = string | [name: string, type: DinerType];

function finishTrip(...guests: Guest[]) {
  store().startBill();
  for (const guest of guests) {
    if (typeof guest === 'string') store().addPerson(guest);
    else store().addPerson(...guest);
  }
  store().finishBill();
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date('2026-12-01'), doNotFake: ['requestAnimationFrame'] });
  useLoadStatus.setState({ bill: 'ready', payment: 'ready' });
  useBillStore.setState({ bill: null, trips: [] });
  finishTrip('Migs', 'Tala', 'Lolo Ben');
  jest.setSystemTime(new Date('2026-12-08'));
  finishTrip('Paolo', 'migs ', ['Lolo Ben', 'senior']);
  jest.useRealTimers();
  store().startBill();
});

describe('suggested people', () => {
  test('come most frequent first, with their latest discount', () => {
    const { frequent, lastGroup } = suggestPeople(store().trips, []);
    expect(frequent.map(({ name }) => name.trim())).toEqual(['migs', 'Lolo Ben', 'Paolo', 'Tala']);
    expect(frequent[1]).toEqual({ name: 'Lolo Ben', type: 'senior' });
    expect(lastGroup).toHaveLength(3);
  });

  test('leave out people already on the bill, whatever the capitals', () => {
    const current: Person[] = [{ id: '1', name: 'MIGS', type: 'regular' }];
    const { frequent, lastGroup } = suggestPeople(store().trips, current);
    expect(frequent.map(({ name }) => name)).toEqual(['Lolo Ben', 'Paolo', 'Tala']);
    expect(lastGroup.map(({ name }) => name)).toEqual(['Paolo', 'Lolo Ben']);
  });

  test('can be added one at a time or all at once', async () => {
    await renderRouter('./src/app', { initialUrl: '/bill/people' });
    await press('Add Lolo Ben, Senior');
    expect(names()).toEqual(['Lolo Ben:senior']);
    expect(screen.queryByRole('button', { name: 'Add Lolo Ben, Senior' })).toBeNull();
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);

    await press('Add all from last trip');
    expect(names()).toHaveLength(3);
    expect(screen.queryByText('Add all from last trip')).toBeNull();
    expect(screen.getByRole('button', { name: 'Add Tala' })).toBeTruthy();
  });

  test('are hidden without past trips', async () => {
    useBillStore.setState({ trips: [] });
    await renderRouter('./src/app', { initialUrl: '/bill/people' });
    expect(screen.queryByText('Add from past trips')).toBeNull();
  });
});

test('a phone that cannot vibrate still works', async () => {
  store().addPerson('Ana');
  await renderRouter('./src/app', { initialUrl: '/bill/item/new' });
  await press('Increase Quantity');
  expect(Haptics.selectionAsync).toHaveBeenCalled();
  expect(screen.getByLabelText('Quantity: 2')).toBeTruthy();
});

test('the subtotal counts to the exact amount', async () => {
  const dish = { name: 'Isaw', quantity: 1, discountEligible: true, shares: {} };
  store().addItem({ ...dish, unitPrice: 1001 });
  await renderRouter('./src/app', { initialUrl: '/bill/items' });
  await act(() => store().addItem({ ...dish, unitPrice: 98999 }));
  expect(screen.getByLabelText('₱1,000.00')).toBeTruthy();
  await waitFor(() => expect(screen.getByText('₱1,000.00')).toBeTruthy(), { timeout: 3000 });
});
