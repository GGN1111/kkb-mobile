import { Redirect, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/button';
import { GoHome } from '@/components/go-home';
import { ShareScreen } from '@/features/receipt/share-screen';
import { confirmDeleteTrip } from '@/features/trips/describe-trip';
import { useBillStore } from '@/store/bill-store';

export default function TripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useBillStore(({ trips }) => trips.find(({ bill }) => bill.id === id));
  const isBeingEdited = useBillStore(({ bill }) => bill?.id === id);
  const openTrip = useBillStore((state) => state.openTrip);
  const removeTrip = useBillStore((state) => state.removeTrip);

  if (isBeingEdited) return <Redirect href="/bill/people" />;
  if (!trip) return <GoHome />;

  return (
    <ShareScreen bill={trip.bill}>
      <Button label="Edit bill" variant="secondary" onPress={() => openTrip(id)} />
      <Button
        label="Delete food trip"
        variant="danger"
        onPress={() => confirmDeleteTrip(trip.bill, () => removeTrip(id))}
      />
    </ShareScreen>
  );
}
