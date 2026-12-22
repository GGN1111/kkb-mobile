import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { FoodArt } from '@/components/food-art';
import { LinkButton } from '@/components/link-button';
import { Notice } from '@/components/notice';
import { confirmDelete } from '@/lib/confirm';
import { useBillStore } from '@/store/bill-store';
import { useLoadStatus } from '@/store/persistence';
import { brand, displayFont, spacing, useTheme } from '@/theme';

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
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
    <ScrollView
      contentInsetAdjustmentBehavior="never"
      style={{ backgroundColor: brand.leaf }}
      contentContainerStyle={styles.page}>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.xl }]}>
        <View>
          <AppText variant="heading" style={styles.name}>
            KKB
          </AppText>
          <AppText variant="heading" accessibilityRole="text" style={styles.tagline}>
            Kanya-kanyang bayad, walang away.
          </AppText>
        </View>
        <FoodArt />
      </View>
      <View
        style={[
          styles.actions,
          { backgroundColor: theme.background, paddingBottom: insets.bottom + spacing.lg },
        ]}>
        <AppText variant="lead">
          Split the food trip bill fairly, with VAT, service charge, and Senior/PWD discounts.
        </AppText>
        {bill ? (
          <>
            <View style={styles.group}>
              <AppText variant="strong">Unfinished bill from {formatDate(bill.createdAt)}</AppText>
              <LinkButton href="/bill/people" label="Continue bill" variant="accent" />
            </View>
            <View style={styles.group}>
              <Button label="Start a new bill" variant="secondary" onPress={confirmNewBill} />
              <LinkButton href="/payment" label="Payment QR" variant="secondary" />
            </View>
          </>
        ) : (
          <>
            {loadFailed && (
              <Notice tone="warn">
                <AppText variant="strong">Your saved bill could not be opened</AppText>
                <AppText>
                  Try closing and reopening the app. Starting a new bill will replace it.
                </AppText>
              </Notice>
            )}
            <View style={styles.group}>
              <Button label="Start a bill" variant="accent" plus onPress={startNewBill} />
              <LinkButton href="/payment" label="Payment QR" variant="secondary" />
            </View>
          </>
        )}
      </View>
    </ScrollView>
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
  page: { flexGrow: 1 },
  hero: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg },
  name: { color: brand.mango, fontFamily: displayFont, fontSize: 72, lineHeight: 84 },
  tagline: { color: brand.onLeaf },
  actions: { flexGrow: 1, padding: spacing.lg, gap: spacing.lg },
  group: { gap: spacing.sm },
});
