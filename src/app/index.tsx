import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { FoodArt } from '@/components/food-art';
import { LinkButton } from '@/components/link-button';
import { Notice } from '@/components/notice';
import { TrashButton } from '@/components/trash-button';
import { confirmDeleteTrip } from '@/features/trips/describe-trip';
import { PastTrips } from '@/features/trips/past-trips';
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
  const deleteCurrentBill = useBillStore((state) => state.deleteCurrentBill);
  const hasTrips = useBillStore((state) => state.trips.length > 0);
  const loadFailed = useLoadStatus((state) => state.bill === 'failed');

  const startNewBill = () => {
    startBill();
    router.push('/bill/people');
  };

  /** Saving anything now would overwrite the data that could not be read. */
  const confirmReplaceSaved = () =>
    confirmDelete({
      title: 'Replace your saved bills?',
      message: 'The bills and past food trips that could not be opened will be lost.',
      confirmLabel: 'Replace',
      onConfirm: startNewBill,
    });

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="never"
      style={{ backgroundColor: brand.leaf }}
      contentContainerStyle={styles.page}>
      <View style={[styles.hero, { paddingTop: insets.top + (hasTrips ? spacing.md : spacing.xl) }]}>
        <View>
          <View style={styles.nameRow}>
            <AppText variant="heading" style={styles.name}>
              KKB
            </AppText>
            {hasTrips && (
              <View style={styles.smallArt}>
                <FoodArt />
              </View>
            )}
          </View>
          <AppText variant="heading" accessibilityRole="text" style={styles.tagline}>
            Kanya-kanyang bayad, walang away.
          </AppText>
        </View>
        {/* Smaller once there are past trips, so they show without scrolling. */}
        {!hasTrips && <FoodArt />}
      </View>
      <View
        style={[
          styles.actions,
          { backgroundColor: theme.background, paddingBottom: insets.bottom + spacing.lg },
        ]}>
        {!hasTrips && (
          <AppText variant="lead">
            Split the food trip bill fairly, with VAT, service charge, and Senior/PWD discounts.
          </AppText>
        )}
        {bill ? (
          <>
            <View style={styles.group}>
              <View style={styles.current}>
                <AppText variant="strong" style={styles.currentName}>
                  Unfinished bill from {formatDate(bill.createdAt)}
                </AppText>
                <TrashButton
                  accessibilityLabel="Delete unfinished bill"
                  onPress={() => confirmDeleteTrip(bill, deleteCurrentBill)}
                />
              </View>
              <LinkButton href="/bill/people" label="Continue bill" variant="accent" />
            </View>
            <View style={styles.group}>
              <Button label="Start a new bill" variant="secondary" onPress={startNewBill} />
              <LinkButton href="/payment" label="Payment QR" variant="secondary" />
            </View>
          </>
        ) : (
          <>
            {loadFailed && (
              <Notice tone="warn">
                <AppText variant="strong">Your saved bills could not be opened</AppText>
                <AppText>
                  Try closing and reopening the app. Starting a new bill will replace them.
                </AppText>
              </Notice>
            )}
            <View style={styles.group}>
              <Button
                label="Start a bill"
                variant="accent"
                plus
                onPress={loadFailed ? confirmReplaceSaved : startNewBill}
              />
              <LinkButton href="/payment" label="Payment QR" variant="secondary" />
            </View>
          </>
        )}
        <PastTrips />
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
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  smallArt: { flex: 1 },
  tagline: { color: brand.onLeaf },
  actions: { flexGrow: 1, padding: spacing.lg, gap: spacing.lg },
  group: { gap: spacing.sm },
  current: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  currentName: { flexShrink: 1 },
});
