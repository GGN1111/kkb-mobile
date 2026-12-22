import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Sheet } from '@/components/sheet';
import { TrashButton } from '@/components/trash-button';
import { computeBill } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { useBillStore, type Trip } from '@/store/bill-store';
import { minTouchSize, spacing } from '@/theme';

import { confirmDeleteTrip, tripDate, tripName } from './describe-trip';

export function PastTrips() {
  const trips = useBillStore((state) => state.trips);
  if (trips.length === 0) return null;

  return (
    <View style={styles.section}>
      <AppText variant="heading">Past food trips</AppText>
      <Sheet>
        {trips.map((trip) => (
          <TripRow key={trip.bill.id} trip={trip} />
        ))}
      </Sheet>
    </View>
  );
}

function TripRow({ trip: { bill, isDone } }: { trip: Trip }) {
  const router = useRouter();
  const openTrip = useBillStore((state) => state.openTrip);
  const removeTrip = useBillStore((state) => state.removeTrip);
  const name = tripName(bill);
  const date = tripDate(bill);
  const people = bill.people.length === 1 ? '1 person' : `${bill.people.length} people`;
  const status = isDone ? formatPesos(computeBill(bill).total) : 'Unfinished';

  const open = () => {
    if (isDone) {
      router.push({ pathname: '/trip/[id]', params: { id: bill.id } });
      return;
    }
    openTrip(bill.id);
    router.push('/bill/people');
  };

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${isDone ? 'Open' : 'Continue'} ${name}, ${date}, ${people}, ${status}`}
        onPress={open}
        style={({ pressed }) => [styles.trip, pressed && styles.pressed]}>
        <View style={styles.title}>
          <AppText variant="strong" style={styles.name}>
            {name}
          </AppText>
          <AppText variant={isDone ? 'amount' : 'muted'}>{status}</AppText>
        </View>
        <AppText variant="muted">
          {date} · {people}
        </AppText>
      </Pressable>
      <TrashButton
        accessibilityLabel={`Delete ${name}, ${date}`}
        onPress={() => confirmDeleteTrip(bill, () => removeTrip(bill.id))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginRight: -spacing.sm },
  trip: { flex: 1, minHeight: minTouchSize, justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  title: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  name: { flexShrink: 1 },
});
