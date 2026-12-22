import { sceneFor } from '@/art/food-scenes';
import { dishKind } from '@/features/bill/dish-kind';

test.each([
  ['Halo-halo', 'dessert'],
  ['Buko Pandan', 'dessert'],
  ['Iced Tea (pitcher)', 'drink'],
  ['2 Cokes', 'drink'],
  ['Pancit Canton', 'noodles'],
  ['Sinigang na Hipon', 'soup'],
  ['Kare-Kare', 'soup'],
  ['Grilled Fish', 'seafood'],
  ['Chicken Inasal with rice', 'chicken'],
  ['PORK BBQ', 'grill'],
  ['Sizzling Sisig', 'grill'],
  ['Garlic rice', 'rice'],
  ['Bangsilog', 'rice'],
  ['Boodle feast', 'rice'],
  ['Item 3', 'plate'],
  ['Steamed vegetables', 'plate'],
  ['Pineapple salad', 'plate'],
  ['', 'plate'],
])('%s gets the %s picture', (name, kind) => {
  expect(dishKind(name)).toBe(kind);
});

test('a trip keeps its card art, and trips differ', () => {
  expect(sceneFor('trip-1')).toBe(sceneFor('trip-1'));
  const scenes = new Set(Array.from({ length: 40 }, (_, index) => sceneFor(`trip-${index}`)));
  expect(scenes.size).toBe(4);
});
