import { summarizeKitchen } from '@/features/dashboard/summary';
import { arrangeShelf, describeDate, freshnessStatus } from '@/features/inventory/freshness';
import {
  emptyIngredient,
  formatQuantity,
  ingredientSchema,
  toIngredientFields,
  toIngredientValues,
} from '@/features/inventory/ingredient-form';
import { dateSourceOptions } from '@/features/inventory/options';
import type { Ingredient } from '@/services/inventory';
import { addDays } from '@/utils/dates';
import { toSearchPattern } from '@/utils/text';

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
    expect(toIngredientFields(ingredientSchema.parse(values))).toEqual({
      name: 'Spinach',
      brand: null,
      barcode: null,
      storage_location: 'refrigerator',
      category: 'other',
      quantity: null,
      unit: null,
      expiration_date: null,
      expiration_date_type: null,
      purchase_date: null,
      notes: null,
    });
  });

  it('saves an ingredient unchanged when nothing is edited', () => {
    const fields = {
      name: 'Rice',
      brand: 'Tilda',
      barcode: '3017620422003',
      storage_location: 'pantry',
      category: 'grains',
      quantity: 1.5,
      unit: 'kg',
      expiration_date: '2027-03-01',
      expiration_date_type: 'ai_estimated',
      purchase_date: '2026-12-01',
      notes: 'Opened',
    } as const;
    const loaded = toIngredientValues(fields as unknown as Ingredient);
    expect(toIngredientFields(ingredientSchema.parse(loaded))).toEqual(fields);
  });

  it('never offers "Estimated by AI" for a date a person enters', () => {
    const values = (current: Parameters<typeof dateSourceOptions>[0]) =>
      dateSourceOptions(current).map((option) => option.value);
    expect(values('user_entered')).toEqual(['manufacturer_label', 'user_entered']);
    expect(values('ai_estimated')).toContain('ai_estimated');
  });

  it('records where a date came from', () => {
    const parsed = ingredientSchema.parse({
      ...values,
      expirationDate: today,
      dateSource: 'user_entered',
    });
    expect(toIngredientFields(parsed)).toMatchObject({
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

it('searches for the text as typed, not as a pattern', () => {
  expect(toSearchPattern('  Whole   MILK ')).toBe('%whole milk%');
  expect(toSearchPattern('50%_\\')).toBe('%50\\%\\_\\\\%');
});
