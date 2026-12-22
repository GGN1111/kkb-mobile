import type { Centavos } from '../money';

/** Hundredths of a percent: 1200 means 12%. */
export type BasisPoints = number;

/** A single choice, so Senior and PWD discounts can never stack. */
export type DinerType = 'regular' | 'senior' | 'pwd';

export interface Person {
  id: string;
  name: string;
  type: DinerType;
}

export interface Item {
  id: string;
  name: string;
  unitPrice: Centavos;
  quantity: number;
  discountEligible: boolean;
  /** Person ID to positive whole-number weight. */
  shares: Record<string, number>;
}

export interface BillSettings {
  /** Whether menu prices include VAT, have it added on top, or have none. */
  vatMode: 'included' | 'added' | 'nonVat';
  serviceChargeRate: BasisPoints;
  serviceChargeBase: 'beforeVat' | 'menuPrice';
  /** How service charge applies to a Senior/PWD diner. */
  discountedServiceCharge: 'afterDiscount' | 'beforeDiscount' | 'exempt';
}

export interface Bill {
  id: string;
  restaurant: string;
  createdAt: string;
  people: Person[];
  items: Item[];
  settings: BillSettings;
  /** Total printed on the paper receipt. */
  receiptTotal?: Centavos;
  /** Rounding difference assigned to one person. May be negative. */
  adjustment?: { personId: string; amount: Centavos };
}

export type BillProblem =
  | { code: 'noPeople' }
  | { code: 'noItems' }
  | { code: 'itemInvalid'; itemId: string }
  | { code: 'itemUnassigned'; itemId: string }
  | { code: 'settingsInvalid' }
  | { code: 'receiptTotalInvalid' }
  | { code: 'adjustmentInvalid' };

export interface PersonBreakdown {
  personId: string;
  itemShares: { itemId: string; amount: Centavos }[];
  /** Sum of item shares at menu prices. */
  itemsTotal: Centavos;
  /** Items before VAT. netAmount + vat - discount = foodCost. */
  netAmount: Centavos;
  /** VAT this person pays. */
  vat: Centavos;
  /** VAT taken out of the menu price by the Senior/PWD exemption. */
  vatRemoved: Centavos;
  discount: Centavos;
  foodCost: Centavos;
  serviceCharge: Centavos;
  adjustment: Centavos;
  total: Centavos;
}

export interface ReceiptCheck {
  /** Receipt total minus computed total. */
  difference: Centavos;
  status: 'match' | 'rounding' | 'mismatch';
}

export interface BillResult {
  people: PersonBreakdown[];
  total: Centavos;
  /** Present only when there is a receipt total and the bill has no problems. */
  receiptCheck?: ReceiptCheck;
  /** The bill can be shared only when this is empty. */
  problems: BillProblem[];
}
