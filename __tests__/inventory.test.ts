import { summarizeKitchen } from '@/features/dashboard/summary';
import { arrangeShelf, describeDate, freshnessStatus } from '@/features/inventory/freshness';
import {
  emptyIngredient,
  formatQuantity,
  ingredientSchema,
  toNewIngredient,
} from '@/features/inventory/ingredient-form';
import { addDays } from '@/utils/dates';

const today = '2026-12-30';
const dated = (days: number) => ({ expiration_date: addDays(today, days) });

describe('freshness', () => {
  it.each([
    [-1, 'past'],
    [0, 'approaching'],
    [2, 'approaching'],
    [3, 'use_soon'],
    [5, 'use_soon'],
    [6, 'fresh'],
  ])('%i days away is %s', (days, status) => {
    expect(freshnessStatus(addDays(today, days), today)).toBe(status);
  });

  it('describes dates without judging safety', () => {
    expect(describeDate(addDays(today, -3), today)).toBe('Dated 3 days ago');
    expect(describeDate(today, today)).toBe('Dated today');
    expect(describeDate(addDays(today, 4), today)).toBe('4 days left');
    expect(describeDate('2027-02-01', today)).toBe('Feb 1, 2027');
  });
});

it('puts each ingredient on the right part of the shelf', () => {
  const shelf = arrangeShelf(
    [
      dated(-9),
      dated(0),
      dated(1),
      dated(2),
      dated(3),
      dated(4),
      dated(5),
      dated(6),
      { expiration_date: null },
    ],
    today,
  );
  expect(shelf.map((section) => [section.key, section.items.length])).toEqual([
    ['past', 1],
    ['today', 1],
    ['tomorrow', 1],
    ['soon', 2],
    ['later', 2],
  ]);
});

describe('ingredient form', () => {
  const values = { ...emptyIngredient, name: '  Spinach ' };

  it('keeps unknown amounts and dates unknown', () => {
    expect(toNewIngredient(ingredientSchema.parse(values))).toEqual({
      name: 'Spinach',
      storage_location: 'refrigerator',
      category: 'other',
      quantity: null,
      unit: null,
      expiration_date: null,
      expiration_date_type: null,
    });
  });

  it('records where a date came from', () => {
    const parsed = ingredientSchema.parse({
      ...values,
      expirationDate: today,
      dateSource: 'user_entered',
    });
    expect(toNewIngredient(parsed)).toMatchObject({
      expiration_date: today,
      expiration_date_type: 'user_entered',
    });
  });

  it.each([
    ['name', { name: '   ' }],
    ['quantity', { quantity: '0' }],
    ['quantity', { quantity: 'two' }],
    ['quantity', { unit: 'g' }],
    ['expirationDate', { expirationDate: '2026-02-30' }],
  ])('reports a bad %s', (field, change) => {
    const result = ingredientSchema.safeParse({ ...values, ...change });
    expect(result.error?.issues[0]?.path).toEqual([field]);
  });

  it('formats amounts', () => {
    expect(formatQuantity({ quantity: 300, unit: 'g' })).toBe('300 g');
    expect(formatQuantity({ quantity: 2, unit: null })).toBe('2');
    expect(formatQuantity({ quantity: null, unit: null })).toBeNull();
  });
});

it('summarizes the kitchen in one sentence', () => {
  const summary = (tracked_ingredients: number, needs_attention: number) =>
    summarizeKitchen({ tracked_ingredients, needs_attention });
  expect(summary(0, 0)).toMatch(/^Add what's in your kitchen/);
  expect(summary(4, 0)).toMatch(/^Nothing on your shelves/);
  expect(summary(4, 1)).toBe('1 ingredient needs your attention.');
  expect(summary(4, 3)).toBe('3 ingredients need your attention.');
});
