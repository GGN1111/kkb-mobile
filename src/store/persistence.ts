import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage } from 'zustand/middleware';

type LoadStatus = 'loading' | 'ready' | 'failed';

/**
 * Kept apart from the saved stores on purpose: updating a saved store writes to storage,
 * which would overwrite data that could not be read.
 */
export const useLoadStatus = create<{ bill: LoadStatus; payment: LoadStatus }>(() => ({
  bill: 'loading',
  payment: 'loading',
}));

export const deviceStorage = <T>() => createJSONStorage<T>(() => AsyncStorage);

/** Records whether a store's saved data was read successfully. */
export function trackLoading<S>(key: 'bill' | 'payment') {
  return () => (_state?: S, error?: unknown) => {
    if (error) console.warn(`Could not read saved ${key} data`, error);
    useLoadStatus.setState({ [key]: error ? 'failed' : 'ready' });
  };
}

/** There is only version 1 so far. Replace with real upgrades when a saved shape changes. */
export function rejectUnknownVersion(_saved: unknown, version: number): never {
  throw new Error(`Unsupported saved data version: ${version}`);
}
