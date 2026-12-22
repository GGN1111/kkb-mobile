import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

/** Turns the card into an image and opens the share sheet. */
export async function shareCard(
  card: RefObject<React.ComponentRef<typeof View> | null>,
): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device');
  }
  const uri = await captureRef(card, { format: 'png', result: 'tmpfile' });
  // The file is left for the system to clean up: on Android, the receiving app may still be
  // reading it after this resolves.
  await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share receipt card' });
}
