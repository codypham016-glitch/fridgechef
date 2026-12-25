import { findDrawing } from '@/features/inventory/food-picture';

it.each([
  ['Tomatoes', 'tomato'],
  ['Organic fresh spinach', 'spinach'],
  ['Fish sauce', 'fish sauce'],
  ['chicken', 'chicken'],
  ['Green onions', 'scallion'],
  ['Orange', 'orange'],
])('%s is drawn as %s', (name, drawing) => {
  expect(findDrawing(name)).toBe(drawing);
});

it.each(['Chicken casserole', 'Leftover stew', '', 'constructor'])(
  'has no drawing for %s, rather than a wrong one',
  (name) => {
    expect(findDrawing(name)).toBeNull();
  },
);

it('draws a type of a food in its own way', () => {
  expect(findDrawing('Whole milk')).not.toEqual(findDrawing('Oat milk'));
  expect(findDrawing('Oatly oat milk')).toEqual(findDrawing('Oat milk'));
});
