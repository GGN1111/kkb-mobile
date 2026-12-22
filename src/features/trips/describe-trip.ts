import type { Bill } from '@/lib/calc';
import { confirmDelete } from '@/lib/confirm';

export function tripName(bill: Bill): string {
  return bill.restaurant.trim() || 'Food trip';
}

export function tripDate(bill: Bill): string {
  return new Date(bill.createdAt).toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function confirmDeleteTrip(bill: Bill, onConfirm: () => void): void {
  confirmDelete({
    title: `Delete ${tripName(bill)}?`,
    message: `This bill from ${tripDate(bill)} will be deleted from this phone. You can't undo this.`,
    confirmLabel: 'Delete',
    onConfirm,
  });
}
