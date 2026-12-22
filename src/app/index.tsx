import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/button';
import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';
import { confirmDelete } from '@/lib/confirm';
import { useBillStore } from '@/store/bill-store';
import { useLoadStatus } from '@/store/persistence';
import { fontSize, useTheme } from '@/theme';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const bill = useBillStore((state) => state.bill);
  const startBill = useBillStore((state) => state.startBill);
  const loadFailed = useLoadStatus((state) => state.bill === 'failed');

  const startNewBill = () => {
    startBill();
    router.push('/bill/people');
  };

  const confirmNewBill = () =>
    confirmDelete({
      title: 'Start a new bill?',
      message: 'Your unfinished bill will be deleted.',
      confirmLabel: 'Delete and start new',
      onConfirm: startNewBill,
    });

  return (
    <Screen description="Split a restaurant bill fairly, down to the centavo.">
      {bill ? (
        <>
          <Text style={[styles.status, { color: theme.text }]}>
            Unfinished bill from {formatDate(bill.createdAt)}
          </Text>
          <LinkButton href="/bill/people" label="Continue bill" />
          <Button label="Start a new bill" variant="secondary" onPress={confirmNewBill} />
        </>
      ) : (
        <>
          {loadFailed && (
            <Text style={[styles.status, { color: theme.danger }]}>
              Your saved bill could not be opened. Try closing and reopening the app. Starting a new
              bill will replace it.
            </Text>
          )}
          <Button label="Start a bill" onPress={startNewBill} />
        </>
      )}
      <LinkButton href="/payment" label="Payment QR" variant="secondary" />
    </Screen>
  );
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-PH', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  status: { fontSize: fontSize.body },
});
