import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

test('walks from home through the bill flow to the receipt card', async () => {
  await renderRouter('./src/app');
  expect(screen).toHavePathname('/');

  const steps = [
    ['Start a bill', '/bill/people'],
    ['Next: Items', '/bill/items'],
    ['Next: Charges', '/bill/charges'],
    ['Next: Summary', '/bill/summary'],
    ['Next: Receipt card', '/bill/receipt'],
  ] as const;

  for (const [label, pathname] of steps) {
    await fireEvent.press(screen.getByText(label));
    expect(screen).toHavePathname(pathname);
  }
});

test('opens the item editor', async () => {
  await renderRouter('./src/app', { initialUrl: '/bill/items' });
  await fireEvent.press(screen.getByText('Add item'));
  expect(screen).toHavePathname('/bill/item/new');
});

test('opens the payment QR screen', async () => {
  await renderRouter('./src/app');
  await fireEvent.press(screen.getByText('Payment QR'));
  expect(screen).toHavePathname('/payment');
});
