import { readListUrl, toLineItem } from '../supabase/functions/_shared/instacart';

const measured = (quantity: number | null, unit: string | null) =>
  toLineItem({ name: 'milk', quantity, unit });

test.each([
  [2, null, { quantity: 2, unit: 'each' }],
  [1.5, 'lbs', { quantity: 1.5, unit: 'pound' }],
  [400, 'g', { quantity: 400, unit: 'gram' }],
  [2, 'Bunches', { quantity: 2, unit: 'bunch' }],
  [3, 'boxes', { quantity: 3, unit: 'each' }],
])('%s %s is an amount Instacart knows', (quantity, unit, expected) => {
  expect(measured(quantity, unit)).toEqual({ name: 'milk', line_item_measurements: [expected] });
});

test('an unknown amount or unit leaves only the name', () => {
  for (const [quantity, unit] of [
    [null, 'cup'],
    [0, 'cup'],
    [2, 'pinches'],
    [2, 'constructor'],
  ] as const) {
    expect(measured(quantity, unit)).toEqual({ name: 'milk' });
  }
});

test("only Instacart's own pages are opened", () => {
  const at = (products_link_url: unknown) => readListUrl({ products_link_url });
  const page = 'https://www.instacart.com/store/shopping_lists/1';
  expect(at(page)).toBe(page);
  expect(at('https://customers.dev.instacart.tools/store/1')).not.toBeNull();
  for (const odd of [
    'http://www.instacart.com/1',
    'https://instacart.com.example.com/1',
    'https://notinstacart.com/1',
    'javascript:alert(1)',
    7,
  ]) {
    expect(at(odd)).toBeNull();
  }
  expect(readListUrl(null)).toBeNull();
});
