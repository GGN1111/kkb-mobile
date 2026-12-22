import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { deviceStorage, rejectUnknownVersion, trackLoading } from './persistence';

interface PaymentProfile {
  displayName: string;
  /** File name only: iOS can move the app folder between updates, so a full path would break. */
  qrFileName?: string;
}

interface PaymentState extends PaymentProfile {
  updateProfile: (changes: Partial<PaymentProfile>) => void;
}

/** Kept across bills, so the payer sets it up once. */
export const usePaymentStore = create<PaymentState>()(
  persist(
    (set) => ({
      displayName: '',
      updateProfile: (changes) => set(changes),
    }),
    {
      name: 'kkb-payment',
      version: 1,
      storage: deviceStorage<PaymentProfile>(),
      partialize: ({ displayName, qrFileName }) => ({ displayName, qrFileName }),
      migrate: rejectUnknownVersion,
      onRehydrateStorage: trackLoading<PaymentState>('payment'),
    },
  ),
);
