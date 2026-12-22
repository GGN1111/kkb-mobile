import type { Item, Person } from '@/lib/calc';

/** Says who shared an item, or returns null when nobody has been chosen. */
export function describeShares(shares: Item['shares'], people: Person[]): string | null {
  const sharers = people.flatMap(({ id, name }) => {
    const weight = shares[id];
    return weight === undefined ? [] : [{ name, weight }];
  });
  const [first] = sharers;
  if (!first) return null;

  const isEven = sharers.every(({ weight }) => weight === first.weight);
  if (isEven && people.length > 1 && sharers.length === people.length) return 'Everyone';
  return sharers
    .map(({ name, weight }) => (isEven ? name : `${name} (${weight})`))
    .join(', ');
}
