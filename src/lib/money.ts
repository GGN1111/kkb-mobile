/** Money is always a whole number of centavos: 15050 means ₱150.50. */
export type Centavos = number;

/** ₱10,000,000.00. Keeps every intermediate product well within safe integers. */
export const MAX_AMOUNT: Centavos = 1_000_000_000;

const PESO_PATTERN = /^(\d+|\d{1,3}(?:,\d{3})+)?(?:\.(\d{0,2}))?$/;

/** Reads typed input such as "1,234.5" or "₱99". Returns null if it is not a valid amount. */
export function parsePesos(input: string): Centavos | null {
  const text = input.replace(/[₱\s]/g, '');
  const match = PESO_PATTERN.exec(text);
  if (!match || !/\d/.test(text)) return null;

  const pesos = Number((match[1] ?? '0').replace(/,/g, ''));
  const centavos = Number((match[2] ?? '').padEnd(2, '0'));
  const amount = pesos * 100 + centavos;
  return amount <= MAX_AMOUNT ? amount : null;
}

export function formatPesos(amount: Centavos): string {
  const absolute = Math.abs(amount);
  const pesos = String(Math.floor(absolute / 100)).replace(/\B(?=(\d{3})+$)/g, ',');
  const centavos = String(absolute % 100).padStart(2, '0');
  return `${amount < 0 ? '-' : ''}₱${pesos}.${centavos}`;
}
