import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Alert } from 'react-native';

import { useBillStore } from '@/store/bill-store';
import { useLoadStatus } from '@/store/persistence';

const store = () => useBillStore.getState();
const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const open = (initialUrl: string) => renderRouter('./src/app', { initialUrl });

/** Answers each confirmation with the button at this position: 0 cancels, 1 deletes. */
let answer: 0 | 1;
let alert: jest.SpyInstance;

beforeEach(() => {
  answer = 1;
  alert = jest
    .spyOn(Alert, 'alert')
    .mockImplementation((_title, _message, buttons) =>
      act(() => buttons?.[answer]?.onPress?.()),
    );
  useLoadStatus.setState({ bill: 'ready', payment: 'ready' });
  useBillStore.setState({ bill: null, trips: [] });
  addBill('Manam');
});

afterEach(() => alert.mockRestore());

function addBill(restaurant: string) {
  store().startBill();
  store().setRestaurant(restaurant);
  store().addPerson('Ana');
  store().addItem({
    name: 'Sisig',
    unitPrice: 25000,
    quantity: 1,
    discountEligible: true,
    shares: { [store().bill!.people[0]!.id]: 1 },
  });
}

test('Done saves the bill and goes home, with nothing left to go back to', async () => {
  await open('/');
  await fireEvent.press(screen.getByText('Continue bill'));
  await act(() => router.push('/bill/summary'));
  await press('Next: Receipt card');
  await press('Done');

  await waitFor(() => expect(screen).toHavePathname('/'));
  expect(router.canGoBack()).toBe(false);
  expect(store().bill).toBeNull();
  expect(screen.getByText('Past food trips')).toBeTruthy();
  expect(screen.getByRole('button', { name: /^Open Manam, .*1 person, ₱/ })).toBeTruthy();
});

test('opens a past trip to share it again, then edit it', async () => {
  const { id } = store().bill!;
  store().finishBill();
  await open('/');
  await press(/^Open Manam/);
  expect(screen).toHavePathname(`/trip/${id}`);
  expect(screen.getByRole('button', { name: 'Share card' })).toBeTruthy();
  expect(store().trips).toHaveLength(1);

  await press('Edit bill');
  await waitFor(() => expect(screen).toHavePathname('/bill/people'));
  expect(store().bill!.id).toBe(id);
  expect(store().trips).toEqual([]);
});

test('keeps an unfinished bill when starting another, and can continue it', async () => {
  const { id } = store().bill!;
  await open('/');
  await press('Start a new bill');
  expect(alert).not.toHaveBeenCalled();
  expect(store().bill!.id).not.toBe(id);

  await act(() => router.dismissTo('/'));
  await press(/^Continue Manam, .*Unfinished$/);
  expect(screen).toHavePathname('/bill/people');
  expect(store().bill!.id).toBe(id);
});

test('deletes a past trip only after confirming', async () => {
  store().finishBill();
  addBill('Mesa');
  store().finishBill();
  await open('/');

  answer = 0;
  await press(/^Delete Manam/);
  expect(alert).toHaveBeenCalledWith('Delete Manam?', expect.any(String), expect.any(Array));
  expect(store().trips).toHaveLength(2);

  answer = 1;
  await press(/^Delete Manam/);
  expect(store().trips.map(({ bill }) => bill.restaurant)).toEqual(['Mesa']);
  expect(screen.queryByText('Manam')).toBeNull();
});

test('deletes the unfinished bill only after confirming', async () => {
  await open('/');
  answer = 0;
  await press('Delete unfinished bill');
  expect(store().bill).not.toBeNull();
  answer = 1;
  await press('Delete unfinished bill');
  expect(store().bill).toBeNull();
  expect(screen.getByText('Start a bill')).toBeTruthy();
});

test('returns home after deleting the open trip', async () => {
  store().finishBill();
  await open('/');
  await press(/^Open Manam/);
  await press('Delete food trip');
  await waitFor(() => expect(screen).toHavePathname('/'));
  expect(router.canGoBack()).toBe(false);
  expect(store().trips).toEqual([]);
});
