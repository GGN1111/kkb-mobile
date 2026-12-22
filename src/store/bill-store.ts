import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  DEFAULT_SETTINGS,
  type Bill,
  type BillSettings,
  type DinerType,
  type Item,
  type Person,
} from '@/lib/calc';
import type { Centavos } from '@/lib/money';

import { deviceStorage, rejectUnknownVersion, trackLoading } from './persistence';

interface BillState {
  bill: Bill | null;
  /** Replaces any current bill. */
  startBill: () => void;
  setRestaurant: (restaurant: string) => void;
  addPerson: (name: string, type?: DinerType) => void;
  updatePerson: (id: string, changes: Partial<Omit<Person, 'id'>>) => void;
  /** Also removes the person from every item. */
  removePerson: (id: string) => void;
  addItem: (item: Omit<Item, 'id'>) => void;
  updateItem: (id: string, changes: Partial<Omit<Item, 'id'>>) => void;
  removeItem: (id: string) => void;
  updateSettings: (changes: Partial<BillSettings>) => void;
  setReceiptTotal: (receiptTotal: Centavos | undefined) => void;
  setAdjustment: (adjustment: Bill['adjustment']) => void;
}

export const useBillStore = create<BillState>()(
  persist(
    (set) => {
      const change = (update: (bill: Bill) => Partial<Bill>) =>
        set(({ bill }) => (bill ? { bill: { ...bill, ...update(bill) } } : {}));

      /** An edit can change the totals, so it clears any rounding adjustment. */
      const edit = (update: (bill: Bill) => Partial<Bill>) =>
        change((bill) => ({ ...update(bill), adjustment: undefined }));

      return {
        bill: null,
        startBill: () =>
          set({
            bill: {
              id: createId(),
              restaurant: '',
              createdAt: new Date().toISOString(),
              people: [],
              items: [],
              settings: { ...DEFAULT_SETTINGS },
            },
          }),
        setRestaurant: (restaurant) => change(() => ({ restaurant })),
        addPerson: (name, type = 'regular') =>
          edit(({ people }) => ({ people: [...people, { id: createId(), name, type }] })),
        updatePerson: (id, changes) =>
          edit(({ people }) => ({ people: updateById(people, id, changes) })),
        removePerson: (id) =>
          edit(({ people, items }) => ({
            people: people.filter((person) => person.id !== id),
            items: items.map((item) => ({
              ...item,
              shares: Object.fromEntries(
                Object.entries(item.shares).filter(([personId]) => personId !== id),
              ),
            })),
          })),
        addItem: (item) => edit(({ items }) => ({ items: [...items, { ...item, id: createId() }] })),
        updateItem: (id, changes) =>
          edit(({ items }) => ({ items: updateById(items, id, changes) })),
        removeItem: (id) =>
          edit(({ items }) => ({ items: items.filter((item) => item.id !== id) })),
        updateSettings: (changes) =>
          edit(({ settings }) => ({ settings: { ...settings, ...changes } })),
        setReceiptTotal: (receiptTotal) => edit(() => ({ receiptTotal })),
        setAdjustment: (adjustment) => change(() => ({ adjustment })),
      };
    },
    {
      name: 'kkb-bill',
      version: 1,
      storage: deviceStorage<Pick<BillState, 'bill'>>(),
      partialize: ({ bill }) => ({ bill }),
      migrate: rejectUnknownVersion,
      onRehydrateStorage: trackLoading<BillState>('bill'),
    },
  ),
);

function updateById<T extends { id: string }>(
  entries: T[],
  id: string,
  changes: Partial<Omit<T, 'id'>>,
): T[] {
  return entries.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry));
}

/** Unique within this device, which is all a local bill needs. */
function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
