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

/** A bill that was finished, or set aside to work on another one. */
export interface Trip {
  bill: Bill;
  isDone: boolean;
}

interface BillState {
  /** The bill being worked on. */
  bill: Bill | null;
  /** Past food trips, newest first. */
  trips: Trip[];
  /** Any current bill is kept in the past trips. */
  startBill: () => void;
  /** Moves the current bill to the past trips. */
  finishBill: () => void;
  deleteCurrentBill: () => void;
  /** Makes a past trip the current bill. Any current bill is kept in the past trips. */
  openTrip: (id: string) => void;
  removeTrip: (id: string) => void;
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
        trips: [],
        startBill: () =>
          set(({ bill, trips }) => ({
            trips: setAside(bill, trips),
            bill: {
              id: createId(),
              restaurant: '',
              createdAt: new Date().toISOString(),
              people: [],
              items: [],
              settings: { ...DEFAULT_SETTINGS },
            },
          })),
        finishBill: () =>
          set(({ bill, trips }) =>
            bill ? { bill: null, trips: addTrip({ bill, isDone: true }, trips) } : {},
          ),
        deleteCurrentBill: () => set({ bill: null }),
        openTrip: (id) =>
          set(({ bill, trips }) => {
            const trip = trips.find((entry) => entry.bill.id === id);
            if (!trip) return {};
            return { bill: trip.bill, trips: setAside(bill, withoutTrip(trips, id)) };
          }),
        removeTrip: (id) => set(({ trips }) => ({ trips: withoutTrip(trips, id) })),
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
      // Data saved before past trips existed has no trips, so it loads with the empty list above.
      version: 1,
      storage: deviceStorage<Pick<BillState, 'bill' | 'trips'>>(),
      partialize: ({ bill, trips }) => ({ bill, trips }),
      migrate: rejectUnknownVersion,
      onRehydrateStorage: trackLoading<BillState>('bill'),
    },
  ),
);

function addTrip(trip: Trip, trips: Trip[]): Trip[] {
  // ISO dates sort as text.
  return [trip, ...trips].sort((a, b) => (a.bill.createdAt < b.bill.createdAt ? 1 : -1));
}

/** Keeps an unfinished bill, unless nothing was entered yet. */
function setAside(bill: Bill | null, trips: Trip[]): Trip[] {
  const isEmpty = !bill?.people.length && !bill?.items.length && !bill?.restaurant.trim();
  return bill && !isEmpty ? addTrip({ bill, isDone: false }, trips) : trips;
}

function withoutTrip(trips: Trip[], id: string): Trip[] {
  return trips.filter((trip) => trip.bill.id !== id);
}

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
