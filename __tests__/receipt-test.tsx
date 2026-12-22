import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { deleteQrImage, getQrImageUri, saveQrImage } from '@/features/payment/qr-storage';
import { computeBill } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { useBillStore } from '@/store/bill-store';
import { usePaymentStore } from '@/store/payment-store';
import { useLoadStatus } from '@/store/persistence';

jest.mock('expo-image-picker', () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));
jest.mock('react-native-view-shot', () => ({ captureRef: jest.fn() }));
jest.mock('@/features/payment/qr-storage', () => ({
  saveQrImage: jest.fn(),
  getQrImageUri: jest.fn((name?: string) => (name ? `file:///documents/${name}` : null)),
  deleteQrImage: jest.fn(),
}));

const store = () => useBillStore.getState();
const button = (name: string) => screen.getByRole('button', { name });
const press = (name: string) => fireEvent.press(button(name));
const open = (initialUrl: string) => renderRouter('./src/app', { initialUrl });

let warn: jest.SpyInstance;

beforeEach(() => {
  jest.clearAllMocks();
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.mocked(Sharing.isAvailableAsync).mockResolvedValue(true);
  jest.mocked(Sharing.shareAsync).mockResolvedValue(undefined);
  jest.mocked(captureRef).mockResolvedValue('file:///tmp/card.png');
  useLoadStatus.setState({ bill: 'ready', payment: 'ready' });
  usePaymentStore.setState({ displayName: '', qrFileName: undefined });
  store().startBill();
  store().setRestaurant('Manam');
  store().addPerson('Ana');
  store().addPerson('Dina', 'pwd');
  shareItem();
});

afterEach(() => warn.mockRestore());

function shareItem() {
  store().addItem({
    name: 'Sisig',
    unitPrice: 224000,
    quantity: 1,
    discountEligible: true,
    shares: Object.fromEntries(store().bill!.people.map(({ id }) => [id, 1])),
  });
}

describe('receipt card', () => {
  test('shows totals and details, and shares the image', async () => {
    await open('/bill/receipt');
    for (const text of ['Manam', 'Ana', '₱1,220.00', 'Dina', '₱880.00', '₱2,100.00']) {
      expect(screen.getByText(text)).toBeTruthy();
    }
    expect(screen.getByText('Senior/PWD discount (20%)')).toBeTruthy();
    expect(screen.getByText('-₱200.00')).toBeTruthy();

    await press('Share card');
    await waitFor(() =>
      expect(Sharing.shareAsync).toHaveBeenCalledWith(
        'file:///tmp/card.png',
        expect.objectContaining({ mimeType: 'image/png' }),
      ),
    );
  });

  test('can hide details', async () => {
    await open('/bill/receipt');
    await fireEvent(screen.getByLabelText('Show items and charges'), 'valueChange', false);
    expect(screen.queryByText(/Senior\/PWD discount \(20%\)/)).toBeNull();
    expect(screen.getByText('₱880.00')).toBeTruthy();
  });

  test('starts without details for a large group', async () => {
    for (let index = 0; index < 7; index++) store().addPerson(`Guest ${index}`);
    await open('/bill/receipt');
    expect(screen.queryByText(/Senior\/PWD discount \(20%\)/)).toBeNull();
  });

  test('waits for the QR to load before sharing, and can leave it out', async () => {
    usePaymentStore.setState({ displayName: 'Ana', qrFileName: 'qr.png' });
    await open('/bill/receipt');
    expect(screen.getByText('Pay to Ana')).toBeTruthy();
    await press('Share card');
    expect(captureRef).not.toHaveBeenCalled();

    await fireEvent(screen.getByLabelText('Payment QR'), 'load');
    await press('Share card');
    await waitFor(() => expect(captureRef).toHaveBeenCalledTimes(1));

    await fireEvent(screen.getByLabelText('Include payment QR'), 'valueChange', false);
    expect(screen.queryByLabelText('Payment QR')).toBeNull();
    await waitFor(() => expect(button('Share card')).toBeEnabled());
  });

  test('says so when sharing fails, and allows another try', async () => {
    jest.mocked(captureRef).mockRejectedValueOnce(new Error('no memory'));
    await open('/bill/receipt');
    await press('Share card');
    await waitFor(() => expect(screen.getByText(/could not be shared/)).toBeTruthy());
    expect(Sharing.shareAsync).not.toHaveBeenCalled();
    expect(button('Share card')).toBeEnabled();
  });

  test('shows only the date and time when there is no restaurant', async () => {
    store().setRestaurant('  ');
    await open('/bill/receipt');
    expect(screen.getByText(/\d{4}.*\d{1,2}:\d{2}/)).toBeTruthy();
    expect(screen.queryByText(/Barkada Food Trip/)).toBeNull();
  });

  test('fits a barkada of 15, and the shown totals still add up', async () => {
    for (let index = 0; index < 13; index++) store().addPerson(`Guest ${index}`);
    const people = store().bill!.people;
    store().updateItem(store().bill!.items[0]!.id, {
      shares: Object.fromEntries(people.map(({ id }) => [id, 1])),
    });
    await open('/bill/receipt');
    for (const { name } of people) expect(screen.getByText(name)).toBeTruthy();
    const result = computeBill(store().bill!);
    expect(result.people.reduce((sum, person) => sum + person.total, 0)).toBe(result.total);
    expect(screen.getByText(formatPesos(result.total))).toBeTruthy();
  });

  test('returns to the summary when the bill is not ready', async () => {
    store().updateItem(store().bill!.items[0]!.id, { shares: {} });
    await open('/bill/receipt');
    expect(screen).toHavePathname('/bill/summary');
  });
});

describe('payment QR', () => {
  const pick = (uri: string) =>
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri, width: 500, height: 500 }],
    });

  test('saves a name and image, then replaces the old image', async () => {
    await open('/payment');
    await fireEvent.changeText(screen.getByLabelText('Your name'), 'Ana');
    pick('file:///cache/a.png');
    jest.mocked(saveQrImage).mockResolvedValueOnce('first.png');
    await press('Choose QR image');
    await waitFor(() => expect(usePaymentStore.getState().qrFileName).toBe('first.png'));
    expect(saveQrImage).toHaveBeenCalledWith('file:///cache/a.png');
    expect(deleteQrImage).not.toHaveBeenCalled();
    expect(usePaymentStore.getState().displayName).toBe('Ana');

    pick('file:///cache/b.png');
    jest.mocked(saveQrImage).mockResolvedValueOnce('second.png');
    await press('Replace QR image');
    await waitFor(() => expect(usePaymentStore.getState().qrFileName).toBe('second.png'));
    expect(deleteQrImage).toHaveBeenCalledWith('first.png');
  });

  test('keeps the current image when picking is canceled or saving fails', async () => {
    usePaymentStore.setState({ qrFileName: 'kept.png' });
    await open('/payment');
    jest
      .mocked(ImagePicker.launchImageLibraryAsync)
      .mockResolvedValueOnce({ canceled: true, assets: null });
    await press('Replace QR image');

    pick('file:///cache/a.png');
    jest.mocked(saveQrImage).mockRejectedValueOnce(new Error('disk full'));
    await press('Replace QR image');
    await waitFor(() => expect(screen.getByText(/could not be saved/)).toBeTruthy());
    expect(usePaymentStore.getState().qrFileName).toBe('kept.png');
    expect(deleteQrImage).not.toHaveBeenCalled();
  });

  test('removes the image after confirming', async () => {
    const alert = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_title, _message, buttons) => act(() => buttons?.[1]?.onPress?.()));
    usePaymentStore.setState({ qrFileName: 'old.png' });
    await open('/payment');
    await press('Remove QR image');
    expect(usePaymentStore.getState().qrFileName).toBeUndefined();
    expect(deleteQrImage).toHaveBeenCalledWith('old.png');
    expect(getQrImageUri).toHaveBeenLastCalledWith(undefined);
    alert.mockRestore();
  });
});
