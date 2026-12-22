import { formatPesos, parsePesos } from '@/lib/money';

test.each([
  ['150.50', 15050],
  ['150.5', 15050],
  ['150', 15000],
  ['150.', 15000],
  ['.5', 50],
  ['0', 0],
  ['1,234.56', 123456],
  ['1,234,567', 123456700],
  [' ₱ 99.99 ', 9999],
  ['10000000', 1_000_000_000],
])('parses %j', (input, expected) => {
  expect(parsePesos(input)).toBe(expected);
});

test.each(['', '.', '₱', 'abc', '-5', '1.234', '1,50', '12,34.00', '1.2.3', '1e3', '10000000.01'])(
  'rejects %j',
  (input) => {
    expect(parsePesos(input)).toBeNull();
  },
);

test.each([
  [0, '₱0.00'],
  [5, '₱0.05'],
  [15050, '₱150.50'],
  [123456789, '₱1,234,567.89'],
  [100000, '₱1,000.00'],
  [-50, '-₱0.50'],
])('formats %d', (amount, expected) => {
  expect(formatPesos(amount)).toBe(expected);
});
