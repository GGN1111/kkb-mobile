import {
  computeBill,
  DEFAULT_SETTINGS,
  type Bill,
  type BillSettings,
  type DinerType,
  type Item,
} from '@/lib/calc';

function makeBill(types: DinerType[], items: Partial<Item>[], extra: Partial<Bill> = {}): Bill {
  const people = types.map((type, index) => ({ id: `p${index}`, name: `Person ${index}`, type }));
  const everyone = Object.fromEntries(people.map(({ id }) => [id, 1]));
  return {
    id: 'bill',
    restaurant: '',
    createdAt: '2026-12-23T00:00:00.000Z',
    people,
    items: items.map((item, index) => ({
      id: `i${index}`,
      name: `Item ${index}`,
      unitPrice: 0,
      quantity: 1,
      discountEligible: true,
      shares: everyone,
      ...item,
    })),
    settings: DEFAULT_SETTINGS,
    ...extra,
  };
}

const totals = (bill: Bill) => computeBill(bill).people.map((person) => person.total);

describe('worked examples from the plan', () => {
  test('A: ₱4,480 shared by four, one PWD', () => {
    const result = computeBill(
      makeBill(['regular', 'regular', 'regular', 'pwd'], [{ unitPrice: 448000 }]),
    );
    expect(result.people.map((person) => person.total)).toEqual([122000, 122000, 122000, 88000]);
    expect(result.people[3]).toEqual({
      personId: 'p3',
      itemShares: [{ itemId: 'i0', amount: 112000 }],
      itemsTotal: 112000,
      netAmount: 100000,
      vat: 0,
      vatRemoved: 12000,
      discount: 20000,
      foodCost: 80000,
      serviceCharge: 8000,
      adjustment: 0,
      total: 88000,
    });
    expect(result.total).toBe(454000);
    expect(result.problems).toEqual([]);
  });

  test('B: ₱1,000 shared by three, one Senior', () => {
    const result = computeBill(
      makeBill(['regular', 'regular', 'senior'], [{ unitPrice: 100000 }]),
    );
    expect(result.people.map((person) => person.itemsTotal)).toEqual([33334, 33333, 33333]);
    expect(result.people.map((person) => person.netAmount)).toEqual([29763, 29762, 29762]);
    expect(result.people.map((person) => person.serviceCharge)).toEqual([2976, 2976, 2381]);
    expect(result.people.map((person) => person.total)).toEqual([36310, 36309, 26191]);
    expect(result.total).toBe(98810);
  });
});

// A regular diner and a Senior each order their own ₱1,120 item, with 10% service charge.
describe('every settings combination', () => {
  type Row = [
    BillSettings['vatMode'],
    BillSettings['serviceChargeBase'],
    BillSettings['discountedServiceCharge'],
    number,
    number,
  ];
  const rows: Row[] = [
    ['included', 'beforeVat', 'afterDiscount', 122000, 88000],
    ['included', 'beforeVat', 'beforeDiscount', 122000, 90000],
    ['included', 'beforeVat', 'exempt', 122000, 80000],
    ['included', 'menuPrice', 'afterDiscount', 123200, 88000],
    ['included', 'menuPrice', 'beforeDiscount', 123200, 91200],
    ['included', 'menuPrice', 'exempt', 123200, 80000],
    ['added', 'beforeVat', 'afterDiscount', 136640, 98560],
    ['added', 'beforeVat', 'beforeDiscount', 136640, 100800],
    ['added', 'beforeVat', 'exempt', 136640, 89600],
    ['added', 'menuPrice', 'afterDiscount', 136640, 98560],
    ['added', 'menuPrice', 'beforeDiscount', 136640, 100800],
    ['added', 'menuPrice', 'exempt', 136640, 89600],
    ['nonVat', 'beforeVat', 'afterDiscount', 123200, 98560],
    ['nonVat', 'beforeVat', 'beforeDiscount', 123200, 100800],
    ['nonVat', 'beforeVat', 'exempt', 123200, 89600],
    ['nonVat', 'menuPrice', 'afterDiscount', 123200, 98560],
    ['nonVat', 'menuPrice', 'beforeDiscount', 123200, 100800],
    ['nonVat', 'menuPrice', 'exempt', 123200, 89600],
  ];

  test.each(rows)(
    'VAT %s, charge on %s, Senior/PWD %s',
    (vatMode, serviceChargeBase, discountedServiceCharge, regular, senior) => {
      const bill = makeBill(
        ['regular', 'senior'],
        [
          { unitPrice: 112000, shares: { p0: 1 } },
          { unitPrice: 112000, shares: { p1: 1 } },
        ],
        {
          settings: {
            vatMode,
            serviceChargeRate: 1000,
            serviceChargeBase,
            discountedServiceCharge,
          },
        },
      );
      expect(totals(bill)).toEqual([regular, senior]);
    },
  );

  test('no service charge', () => {
    const settings = { ...DEFAULT_SETTINGS, serviceChargeRate: 0 };
    expect(totals(makeBill(['regular', 'pwd'], [{ unitPrice: 224000 }], { settings }))).toEqual([
      112000, 80000,
    ]);
  });
});

describe('items', () => {
  test('splits by weight and quantity', () => {
    const result = computeBill(
      makeBill(['regular', 'regular'], [{ unitPrice: 5000, quantity: 2, shares: { p0: 2, p1: 1 } }]),
    );
    expect(result.people.map((person) => person.itemsTotal)).toEqual([6667, 3333]);
  });

  test('gives leftover centavos to the largest remainder, not the first person', () => {
    // 100 split 1:2 is 33.33 and 66.67, so the second person gets the leftover.
    const result = computeBill(
      makeBill(['regular', 'regular'], [{ unitPrice: 100, shares: { p0: 1, p1: 2 } }]),
    );
    expect(result.people.map((person) => person.itemsTotal)).toEqual([33, 67]);
  });

  test('charges a Senior full price for items that do not qualify', () => {
    const [senior] = computeBill(
      makeBill(['senior'], [{ unitPrice: 112000 }, { unitPrice: 56000, discountEligible: false }]),
    ).people;
    expect(senior).toMatchObject({
      netAmount: 150000,
      vat: 6000,
      vatRemoved: 12000,
      discount: 20000,
      foodCost: 136000,
      serviceCharge: 13000,
      total: 149000,
    });
  });
});

describe('receipt check', () => {
  const bill = (extra: Partial<Bill>) => makeBill(['regular'], [{ unitPrice: 112000 }], extra);

  test.each([
    [122000, 0, 'match'],
    [122100, 100, 'rounding'],
    [121900, -100, 'rounding'],
    [122101, 101, 'mismatch'],
    [121899, -101, 'mismatch'],
  ])('receipt total %d', (receiptTotal, difference, status) => {
    expect(computeBill(bill({ receiptTotal })).receiptCheck).toEqual({ difference, status });
  });

  test('is absent without a receipt total', () => {
    expect(computeBill(bill({})).receiptCheck).toBeUndefined();
  });

  test('an adjustment closes the difference and is shown separately', () => {
    const result = computeBill(
      bill({ receiptTotal: 121950, adjustment: { personId: 'p0', amount: -50 } }),
    );
    expect(result.people[0]).toMatchObject({ adjustment: -50, total: 121950 });
    expect(result.total).toBe(121950);
    expect(result.receiptCheck).toEqual({ difference: 0, status: 'match' });
  });

  test.each([
    ['too large', { personId: 'p0', amount: 101 }],
    ['unknown person', { personId: 'gone', amount: 10 }],
  ])('rejects an adjustment: %s', (_reason, adjustment) => {
    const result = computeBill(bill({ receiptTotal: 122000, adjustment }));
    expect(result.problems).toEqual([{ code: 'adjustmentInvalid' }]);
    expect(result.total).toBe(122000);
    expect(result.receiptCheck).toBeUndefined();
  });
});

describe('problems', () => {
  test('empty bill', () => {
    expect(computeBill(makeBill([], []))).toEqual({
      people: [],
      total: 0,
      problems: [{ code: 'noPeople' }, { code: 'noItems' }],
    });
  });

  test.each<Record<string, number>>([{}, { removed: 1 }])('item with no current diners: %j', (shares) => {
    const result = computeBill(makeBill(['regular'], [{ unitPrice: 100, shares }]));
    expect(result.problems).toEqual([{ code: 'itemUnassigned', itemId: 'i0' }]);
    expect(result.total).toBe(0);
  });

  test.each<Partial<Item>>([
    { unitPrice: -1 },
    { unitPrice: 1.5 },
    { unitPrice: NaN },
    { quantity: 0 },
    { quantity: 1.5 },
    { unitPrice: 1_000_000_000, quantity: 2 },
    { shares: { p0: 0 } },
    { shares: { p0: 0.5 } },
  ])('invalid item: %j', (item) => {
    const result = computeBill(makeBill(['regular'], [{ unitPrice: 100, ...item }]));
    expect(result.problems).toEqual([{ code: 'itemInvalid', itemId: 'i0' }]);
    expect(result.total).toBe(0);
  });

  test.each([-1, 10001, 0.5, NaN])('invalid service charge rate: %d', (serviceChargeRate) => {
    const settings = { ...DEFAULT_SETTINGS, serviceChargeRate };
    const result = computeBill(makeBill(['regular'], [{ unitPrice: 112000 }], { settings }));
    expect(result.problems).toEqual([{ code: 'settingsInvalid' }]);
    expect(result.total).toBe(112000);
  });

  test('invalid receipt total', () => {
    const bill = makeBill(['regular'], [{ unitPrice: 100 }], { receiptTotal: -1 });
    expect(computeBill(bill).problems).toEqual([{ code: 'receiptTotalInvalid' }]);
  });
});

describe('randomized bills', () => {
  // Fixed seed, so a failure can be reproduced.
  let state = 20261223;
  const random = (min: number, max: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return min + Math.floor((state / 2 ** 32) * (max - min + 1));
  };
  const pick = <T>(options: readonly [T, ...T[]]): T =>
    options[random(0, options.length - 1)] ?? options[0];

  function randomBill(): Bill {
    const types = Array.from({ length: random(1, 15) }, () =>
      pick<DinerType>(['regular', 'regular', 'senior', 'pwd']),
    );
    const items = Array.from({ length: random(1, 20) }, () => {
      const shares: Record<string, number> = { [`p${random(0, types.length - 1)}`]: random(1, 5) };
      types.forEach((_type, index) => {
        if (random(0, 1)) shares[`p${index}`] = random(1, 5);
      });
      return {
        unitPrice: random(0, 500000),
        quantity: random(1, 6),
        discountEligible: random(0, 4) > 0,
        shares,
      };
    });
    return makeBill(types, items, {
      settings: {
        vatMode: pick(['included', 'added', 'nonVat']),
        serviceChargeRate: random(0, 1500),
        serviceChargeBase: pick(['beforeVat', 'menuPrice']),
        discountedServiceCharge: pick(['afterDiscount', 'beforeDiscount', 'exempt']),
      },
    });
  }

  /** The same rules in plain decimals with no rounding, written separately from the engine. */
  function exactTotal(bill: Bill, index: number): number {
    const { vatMode, serviceChargeRate, serviceChargeBase, discountedServiceCharge } =
      bill.settings;
    const person = bill.people[index]!;
    let food = 0;
    let chargeBase = 0;
    for (const item of bill.items) {
      const weights = Object.values(item.shares).reduce((a, b) => a + b, 0);
      const menu = (item.unitPrice * item.quantity * (item.shares[person.id] ?? 0)) / weights;
      const net = vatMode === 'included' ? menu / 1.12 : menu;
      const fullBase = serviceChargeBase === 'menuPrice' ? menu : net;
      if (person.type !== 'regular' && item.discountEligible) {
        food += net * 0.8;
        chargeBase += discountedServiceCharge === 'afterDiscount' ? net * 0.8 : fullBase;
      } else {
        food += vatMode === 'added' ? menu * 1.12 : menu;
        chargeBase += fullBase;
      }
    }
    const exempt = person.type !== 'regular' && discountedServiceCharge === 'exempt';
    return food + (exempt ? 0 : (chargeBase * serviceChargeRate) / 10000);
  }

  test('always add up and stay close to the exact answer', () => {
    for (let run = 0; run < 3000; run++) {
      const bill = randomBill();
      const result = computeBill(bill);
      const errors: string[] = [];
      const check = (condition: boolean, message: string) => {
        if (!condition) errors.push(message);
      };

      check(result.problems.length === 0, 'has problems');
      check(
        result.people.reduce((total, person) => total + person.total, 0) === result.total,
        'people do not sum to the bill',
      );
      for (const item of bill.items) {
        const shared = result.people
          .flatMap((person) => person.itemShares)
          .filter((share) => share.itemId === item.id)
          .reduce((total, share) => total + share.amount, 0);
        check(shared === item.unitPrice * item.quantity, `${item.id} shares do not sum`);
      }
      result.people.forEach((person, index) => {
        const { itemShares, ...amounts } = person;
        const values = [...itemShares.map((share) => share.amount), ...Object.values(amounts)];
        check(
          values.every((value) => typeof value === 'string' || (Number.isInteger(value) && value >= 0)),
          `${person.personId} has a fractional or negative amount`,
        );
        check(
          person.netAmount + person.vat - person.discount === person.foodCost &&
            person.foodCost + person.serviceCharge === person.total,
          `${person.personId} breakdown does not add up`,
        );
        // Under 1 centavo per item split (about 1.3 after VAT and service charge), plus the
        // half-centavo rounding steps.
        const tolerance = 1.3 * itemShares.length + 3;
        check(
          Math.abs(person.total - exactTotal(bill, index)) <= tolerance,
          `${person.personId} is too far from the exact total`,
        );
      });

      if (errors.length > 0) throw new Error(`Run ${run}: ${errors.join('; ')}\n${JSON.stringify(bill)}`);
    }
  });
});
