import { MAX_AMOUNT, type Centavos } from '../money';
import { allocate, scale } from './rounding';
import type {
  Bill,
  BillProblem,
  BillResult,
  BillSettings,
  Item,
  Person,
  PersonBreakdown,
  ReceiptCheck,
} from './types';

const FULL_RATE = 10_000;
const VAT_RATE = 1_200;
const DISCOUNT_RATE = 2_000;
const MAX_WEIGHT = 1_000;

/** Largest receipt difference treated as rounding: ₱1.00. */
export const MAX_ROUNDING_DIFFERENCE: Centavos = 100;

export const DEFAULT_SETTINGS: Readonly<BillSettings> = {
  vatMode: 'included',
  serviceChargeRate: 1_000,
  serviceChargeBase: 'beforeVat',
  discountedServiceCharge: 'afterDiscount',
};

/** Computes what each person owes. See docs/PLAN.md, section 3, for the rules. */
export function computeBill(bill: Bill): BillResult {
  const problems: BillProblem[] = [];
  if (bill.people.length === 0) problems.push({ code: 'noPeople' });
  if (bill.items.length === 0) problems.push({ code: 'noItems' });

  let { settings } = bill;
  if (!isIntegerBetween(settings.serviceChargeRate, 0, FULL_RATE)) {
    problems.push({ code: 'settingsInvalid' });
    settings = { ...settings, serviceChargeRate: 0 };
  }

  const sharesByPerson = new Map<string, ItemShare[]>(bill.people.map(({ id }) => [id, []]));
  for (const item of bill.items) {
    if (!isValidItem(item)) {
      problems.push({ code: 'itemInvalid', itemId: item.id });
      continue;
    }
    const sharers = bill.people.filter(({ id }) => item.shares[id] !== undefined);
    if (sharers.length === 0) {
      problems.push({ code: 'itemUnassigned', itemId: item.id });
      continue;
    }
    const amounts = allocate(
      item.unitPrice * item.quantity,
      sharers.map(({ id }) => item.shares[id] ?? 0),
    );
    sharers.forEach(({ id }, index) => {
      sharesByPerson.get(id)?.push({ item, amount: amounts[index] ?? 0 });
    });
  }

  const people = bill.people.map((person) =>
    computePerson(person, sharesByPerson.get(person.id) ?? [], settings),
  );

  if (bill.adjustment) {
    const { personId, amount } = bill.adjustment;
    const person = people.find((entry) => entry.personId === personId);
    const isValid =
      isIntegerBetween(amount, -MAX_ROUNDING_DIFFERENCE, MAX_ROUNDING_DIFFERENCE) &&
      person !== undefined &&
      person.total + amount >= 0;
    if (isValid) {
      person.adjustment = amount;
      person.total += amount;
    } else {
      problems.push({ code: 'adjustmentInvalid' });
    }
  }

  const total = sum(people.map((person) => person.total));
  const { receiptTotal } = bill;
  if (receiptTotal !== undefined && !isIntegerBetween(receiptTotal, 0, MAX_AMOUNT)) {
    problems.push({ code: 'receiptTotalInvalid' });
  }

  const result: BillResult = { people, total, problems };
  if (receiptTotal !== undefined && problems.length === 0) {
    result.receiptCheck = checkReceipt(receiptTotal, total);
  }
  return result;
}

interface ItemShare {
  item: Item;
  amount: Centavos;
}

function computePerson(
  person: Person,
  shares: ItemShare[],
  settings: BillSettings,
): PersonBreakdown {
  const { vatMode, serviceChargeRate, serviceChargeBase, discountedServiceCharge } = settings;
  const isDiscounted = person.type !== 'regular';
  const amountOf = (eligible: boolean) =>
    sum(
      shares
        .filter(({ item }) => (isDiscounted && item.discountEligible) === eligible)
        .map(({ amount }) => amount),
    );
  const beforeVat = (amount: Centavos) =>
    vatMode === 'included' ? scale(amount, FULL_RATE, FULL_RATE + VAT_RATE) : amount;

  const regular = amountOf(false);
  const regularNet = beforeVat(regular);
  let vat = 0;
  if (vatMode === 'included') vat = regular - regularNet;
  if (vatMode === 'added') vat = scale(regular, VAT_RATE, FULL_RATE);

  const eligible = amountOf(true);
  const eligibleNet = beforeVat(eligible);
  const discount = scale(eligibleNet, DISCOUNT_RATE, FULL_RATE);

  const chargeable = (menuAmount: Centavos, net: Centavos) =>
    serviceChargeBase === 'menuPrice' ? menuAmount : net;
  const eligibleBase =
    discountedServiceCharge === 'afterDiscount'
      ? eligibleNet - discount
      : chargeable(eligible, eligibleNet);
  const isExempt = isDiscounted && discountedServiceCharge === 'exempt';
  const serviceCharge = isExempt
    ? 0
    : scale(chargeable(regular, regularNet) + eligibleBase, serviceChargeRate, FULL_RATE);

  const netAmount = regularNet + eligibleNet;
  const foodCost = netAmount + vat - discount;
  return {
    personId: person.id,
    itemShares: shares.map(({ item, amount }) => ({ itemId: item.id, amount })),
    itemsTotal: regular + eligible,
    netAmount,
    vat,
    vatRemoved: eligible - eligibleNet,
    discount,
    foodCost,
    serviceCharge,
    adjustment: 0,
    total: foodCost + serviceCharge,
  };
}

function checkReceipt(receiptTotal: Centavos, total: Centavos): ReceiptCheck {
  const difference = receiptTotal - total;
  if (difference === 0) return { difference, status: 'match' };
  const isRounding = Math.abs(difference) <= MAX_ROUNDING_DIFFERENCE;
  return { difference, status: isRounding ? 'rounding' : 'mismatch' };
}

function isValidItem({ unitPrice, quantity, shares }: Item): boolean {
  return (
    isIntegerBetween(unitPrice, 0, MAX_AMOUNT) &&
    isIntegerBetween(quantity, 1, MAX_AMOUNT) &&
    unitPrice * quantity <= MAX_AMOUNT &&
    Object.values(shares).every((weight) => isIntegerBetween(weight, 1, MAX_WEIGHT))
  );
}

function isIntegerBetween(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
