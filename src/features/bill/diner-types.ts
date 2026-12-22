import type { DinerType } from '@/lib/calc';

export const DINER_TYPES = [
  { value: 'regular', label: 'Regular' },
  { value: 'senior', label: 'Senior' },
  { value: 'pwd', label: 'PWD' },
] as const;

/** Null for regular diners, who need no label. */
export const DISCOUNT_LABELS: Record<DinerType, string | null> = {
  regular: null,
  senior: 'Senior',
  pwd: 'PWD',
};
