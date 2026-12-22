import type { Person } from '@/lib/calc';

export function findNameProblem(name: string, others: Person[]): string | null {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return 'Enter a name.';
  const isTaken = others.some((person) => person.name.toLowerCase() === normalized);
  return isTaken ? 'That name is already used. Add an initial to tell them apart.' : null;
}
