import { findDrawing } from '@/features/inventory/food-picture';

it.each([
  ['Tomatoes', 'tomato'],
  ['Organic baby spinach', 'spinach'],
  ['Chicken broth', 'chicken broth'],
  ['chicken breasts', 'chicken'],
  ['Green onions', 'scallion'],
  ['Orange juice', 'orange juice'],
  ['Orange', 'orange'],
])('%s is drawn as %s', (name, drawing) => {
  expect(findDrawing(name)).toBe(drawing);
});

it.each(['Chicken nuggets', 'Dish soap', 'Leftover stew', '', 'constructor'])(
  'has no drawing for %s, rather than a wrong one',
  (name) => {
    expect(findDrawing(name)).toBeNull();
  },
);
