import type { Centavos } from '../money';
import type { Item } from './types';

export function itemTotal({ unitPrice, quantity }: Pick<Item, 'unitPrice' | 'quantity'>): Centavos {
  return unitPrice * quantity;
}

/** Sum at menu prices, including items not assigned to anyone yet. */
export function itemsSubtotal(items: Item[]): Centavos {
  return items.reduce((total, item) => total + itemTotal(item), 0);
}
