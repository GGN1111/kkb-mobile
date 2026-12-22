import type { BasisPoints } from './calc';

/** Reads typed input such as "10" or "7.5". Returns null unless it is from 0 to 100. */
export function parsePercent(input: string): BasisPoints | null {
  const match = /^(\d{1,3})(?:\.(\d{0,2}))?$/.exec(input.replace(/[%\s]/g, ''));
  if (!match) return null;
  const rate = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return rate <= 10_000 ? rate : null;
}

export function formatPercent(rate: BasisPoints): string {
  return String(rate / 100);
}
