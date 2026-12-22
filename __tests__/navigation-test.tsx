import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Alert } from 'react-native';

import { useBillStore } from '@/store/bill-store';
import { useLoadStatus } from '@/store/persistence';

beforeEach(() => {
  useBillStore.setState({ bill: null });
  useLoadStatus.setState({ bill: 'ready', payment: 'ready' });
});

test('starts a bill from home', async () => {
  await renderRouter('./src/app');
  expect(screen).toHavePathname('/');
  await fireEvent.press(screen.getByText('Start a bill'));
  expect(screen).toHavePathname('/bill/people');
  expect(useBillStore.getState().bill).not.toBeNull();
});

test('goes from the summary to the receipt card', async () => {
  await renderRouter('./src/app', { initialUrl: '/bill/summary' });
  await fireEvent.press(screen.getByText('Next: Receipt card'));
  expect(screen).toHavePathname('/bill/receipt');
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
