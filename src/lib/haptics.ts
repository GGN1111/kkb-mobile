import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Vibration is a bonus, so a phone that cannot do it is not an error. */
function play(effect: () => Promise<void>): void {
  if (Platform.OS !== 'web') effect().catch(() => {});
}

export const haptics = {
  /** Changing a choice or a number. */
  select: () => play(() => Haptics.selectionAsync()),
  /** Adding or saving something. */
  add: () => play(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  delete: () => play(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)),
  done: () => play(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};
