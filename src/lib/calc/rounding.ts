import type { Centavos } from '../money';

/** amount * numerator / denominator, rounded half up. For non-negative whole numbers. */
export function scale(amount: Centavos, numerator: number, denominator: number): Centavos {
  return Math.floor((2 * amount * numerator + denominator) / (2 * denominator));
}

/**
 * Splits an amount by whole-number weights so the parts always sum to the amount.
 * Leftover centavos go to the largest remainders, then to earlier entries.
 */
export function allocate(amount: Centavos, weights: number[]): Centavos[] {
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const parts = weights.map((weight, index) => ({
    index,
    share: Math.floor((amount * weight) / totalWeight),
    remainder: (amount * weight) % totalWeight,
  }));
  const leftover = amount - parts.reduce((sum, part) => sum + part.share, 0);

  const winners = new Set(
    [...parts]
      .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
      .slice(0, leftover)
      .map((part) => part.index),
  );
  return parts.map((part) => part.share + (winners.has(part.index) ? 1 : 0));
}
