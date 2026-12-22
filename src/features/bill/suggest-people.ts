import type { Person } from '@/lib/calc';
import type { Trip } from '@/store/bill-store';

export type Suggestion = Pick<Person, 'name' | 'type'>;

const MAX_SUGGESTIONS = 8;

const keyOf = ({ name }: Suggestion) => name.trim().toLowerCase();

/**
 * People from past trips who are not on this bill yet. Expects trips newest first, so each
 * person's latest name and discount are used.
 */
export function suggestPeople(trips: Trip[], current: Person[]) {
  const alreadyAdded = new Set(current.map(keyOf));
  const isMissing = (person: Suggestion) => !alreadyAdded.has(keyOf(person));

  const found = new Map<string, Suggestion & { trips: number }>();
  for (const person of trips.flatMap(({ bill }) => bill.people)) {
    const known = found.get(keyOf(person));
    if (known) known.trips += 1;
    else found.set(keyOf(person), { name: person.name, type: person.type, trips: 1 });
  }

  const lastGroup = trips.find(({ bill }) => bill.people.length > 0)?.bill.people ?? [];
  return {
    /** Most frequent first. Ties keep the most recent first. */
    frequent: [...found.values()]
      .filter(isMissing)
      .sort((a, b) => b.trips - a.trips)
      .slice(0, MAX_SUGGESTIONS)
      .map(({ name, type }): Suggestion => ({ name, type })),
    lastGroup: lastGroup.filter(isMissing).map(({ name, type }): Suggestion => ({ name, type })),
  };
}
