import { Alert, Platform } from 'react-native';

import { haptics } from './haptics';

interface Options {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/** Asks before an action that deletes something. */
export function confirmDelete({ title, message, confirmLabel, onConfirm }: Options): void {
  const confirm = () => {
    haptics.delete();
    onConfirm();
  };
  // React Native's Alert does nothing on web.
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) confirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: confirm },
  ]);
}
