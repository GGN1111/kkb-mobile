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
  ['Sizzling Sisig', 'sizzling'],
  ['Garlic rice', 'rice'],
  ['Bangsilog', 'rice'],
  ['Boodle feast', 'boodle'],
  ['Shrimp tempura', 'shrimp'],
  ['Chili Crab', 'crab'],
  ['Lumpiang Shanghai', 'lumpia'],
  ['Pork Siomai', 'dumpling'],
  ['Wonton noodles', 'noodles'],
  ['Cheeseburger', 'burger'],
  ['Burger steak', 'sizzling'],
  ['Hawaiian Pizza', 'pizza'],
  ['French fries', 'fries'],
  ['Garlic bread', 'bread'],
  ['Mocha cake', 'cake'],
  ['Buko pie', 'dessert'],
  ['Ube ice cream', 'iceCream'],
  ['Kapeng Barako', 'coffee'],
  ['Coffee jelly', 'dessert'],
  ['San Mig Light', 'beer'],
  ['Root beer', 'drink'],
  ['Watermelon shake', 'drink'],
  ['Tortang talong', 'egg'],
  ['Egg fried rice', 'rice'],
  ['Extra egg', 'egg'],
  ['Chopsuey', 'vegetables'],
  ['Item 3', 'plate'],
  ['Steamed vegetables', 'vegetables'],
  // Not a pie.
  ['Pineapple', 'plate'],
  ['', 'plate'],
])('%s gets the %s picture', (name, kind) => {
  expect(dishKind(name)).toBe(kind);
});

test('a trip keeps its card art, and trips differ', () => {
  expect(sceneFor('trip-1')).toBe(sceneFor('trip-1'));
  const scenes = new Set(Array.from({ length: 40 }, (_, index) => sceneFor(`trip-${index}`)));
  expect(scenes.size).toBe(4);
});
