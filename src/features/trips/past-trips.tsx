import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { LayoutAnimationConfig } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { listMotion } from '@/components/list-motion';
import { TornEdge } from '@/components/torn-edge';
import { TrashButton } from '@/components/trash-button';
import { computeBill } from '@/lib/calc';
import { formatPesos } from '@/lib/money';
import { useBillStore, type Trip } from '@/store/bill-store';
import { minTouchSize, radius, spacing, useTheme } from '@/theme';

import { confirmDeleteTrip, tripDate, tripName } from './describe-trip';

const MAX_AVATARS = 6;

export function PastTrips() {
  const trips = useBillStore((state) => state.trips);
  if (trips.length === 0) return null;

  return (
    <View style={styles.section}>
      <AppText variant="heading">Past food trips</AppText>
      <LayoutAnimationConfig skipEntering skipExiting>
        {trips.map((trip) => (
          <Animated.View key={trip.bill.id} {...listMotion()}>
            <TripReceipt trip={trip} />
          </Animated.View>
        ))}
      </LayoutAnimationConfig>
    </View>
  );
}

/** A past trip drawn as a small torn-off receipt. */
function TripReceipt({ trip: { bill, isDone } }: { trip: Trip }) {
  const router = useRouter();
  const theme = useTheme();
  const openTrip = useBillStore((state) => state.openTrip);
  const removeTrip = useBillStore((state) => state.removeTrip);
  const name = tripName(bill);
  const date = tripDate(bill);
  const people = bill.people.length === 1 ? '1 person' : `${bill.people.length} people`;
  const status = isDone ? formatPesos(computeBill(bill).total) : 'Unfinished';
  const extraPeople = bill.people.length - MAX_AVATARS;

  const open = () => {
    if (isDone) {
      router.push({ pathname: '/trip/[id]', params: { id: bill.id } });
      return;
    }
    openTrip(bill.id);
    router.push('/bill/people');
  };

  return (
    <View>
      <View style={[styles.receipt, { backgroundColor: theme.surface }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${isDone ? 'Open' : 'Continue'} ${name}, ${date}, ${people}, ${status}`}
          onPress={open}
          style={({ pressed }) => [styles.trip, pressed && styles.pressed]}>
          <View style={styles.title}>
            <AppText variant="strong">{name}</AppText>
            <AppText variant="muted">{date}</AppText>
          </View>
          <View style={styles.bottom}>
            <View style={styles.avatars}>
              {bill.people.slice(0, MAX_AVATARS).map((person, index) => (
                <Avatar key={person.id} name={person.name} index={index} size={26} />
              ))}
              {extraPeople > 0 && <AppText variant="muted">+{extraPeople}</AppText>}
            </View>
            <AppText variant={isDone ? 'amount' : 'muted'}>{status}</AppText>
          </View>
        </Pressable>
        <View style={styles.trash}>
          <TrashButton
            accessibilityLabel={`Delete ${name}, ${date}`}
            onPress={() => confirmDeleteTrip(bill, () => removeTrip(bill.id))}
          />
        </View>
      </View>
      <TornEdge color={theme.surface} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  receipt: { borderTopLeftRadius: radius.md, borderTopRightRadius: radius.md },
  trip: { padding: spacing.md, paddingBottom: spacing.sm, gap: spacing.sm },
  // Leaves room for the trash button.
  title: { paddingRight: minTouchSize - spacing.sm },
  pressed: { opacity: 0.6 },
  bottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  avatars: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  trash: { position: 'absolute', top: spacing.xs, right: spacing.xs },
});
