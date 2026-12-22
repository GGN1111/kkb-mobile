import { Slot } from 'expo-router';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { Alert, Text } from 'react-native';

import { ErrorBoundary } from '@/app/_layout';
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

test('shows a way home from an unknown page', async () => {
  await renderRouter('./src/app', { initialUrl: '/nope' });
  await fireEvent.press(screen.getByText('Go home'));
  expect(screen).toHavePathname('/');
});

test('explains a crash and recovers when trying again', async () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
  let isBroken = true;
  const Home = () => {
    if (isBroken) throw new Error('broken screen');
    return <Text>Recovered</Text>;
  };
  await renderRouter({ _layout: { default: () => <Slot />, ErrorBoundary }, index: Home });
  expect(screen.getByText('Something went wrong')).toBeTruthy();
  isBroken = false;
  await fireEvent.press(screen.getByText('Try again'));
  expect(await screen.findByText('Recovered')).toBeTruthy();
  consoleError.mockRestore();
});
