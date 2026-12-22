import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Alert } from 'react-native';

import { useBillStore } from '@/store/bill-store';
import { useLoadStatus } from '@/store/persistence';

beforeEach(() => {
  useBillStore.setState({ bill: null });
  useLoadStatus.setState({ bill: 'ready', payment: 'ready' });
});

test('walks from home through the bill flow to the receipt card', async () => {
  await renderRouter('./src/app');
  expect(screen).toHavePathname('/');

  const steps = [
    ['Start a bill', '/bill/people'],
    ['Next: Items', '/bill/items'],
    ['Next: Charges', '/bill/charges'],
    ['Next: Summary', '/bill/summary'],
    ['Next: Receipt card', '/bill/receipt'],
  ] as const;

  for (const [label, pathname] of steps) {
    await fireEvent.press(screen.getByText(label));
    expect(screen).toHavePathname(pathname);
  }
  expect(useBillStore.getState().bill).not.toBeNull();
});

test('opens the item editor', async () => {
  await renderRouter('./src/app', { initialUrl: '/bill/items' });
  await fireEvent.press(screen.getByText('Add item'));
  expect(screen).toHavePathname('/bill/item/new');
});

test('opens the payment QR screen', async () => {
  await renderRouter('./src/app');
  await fireEvent.press(screen.getByText('Payment QR'));
  expect(screen).toHavePathname('/payment');
});

test('continues an unfinished bill without replacing it', async () => {
  useBillStore.getState().startBill();
  const { bill } = useBillStore.getState();
  await renderRouter('./src/app');

  expect(screen.getByText(/^Unfinished bill from/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Continue bill'));
  expect(screen).toHavePathname('/bill/people');
  expect(useBillStore.getState().bill).toBe(bill);
});

test('asks before replacing an unfinished bill', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  useBillStore.getState().startBill();
  const { bill } = useBillStore.getState();
  await renderRouter('./src/app');

  await fireEvent.press(screen.getByText('Start a new bill'));
  expect(alert).toHaveBeenCalledTimes(1);
  expect(useBillStore.getState().bill).toBe(bill);
  expect(screen).toHavePathname('/');
  alert.mockRestore();
});

test('says so when the saved bill could not be opened', async () => {
  useLoadStatus.setState({ bill: 'failed' });
  await renderRouter('./src/app');
  expect(screen.getByText(/could not be opened/)).toBeTruthy();
});
