import {
  describeDate,
  freshnessStatus,
  splitShelf,
  summarizeKitchen,
} from '@/features/inventory/freshness';
import {
  emptyIngredient,
  ingredientSchema,
  toIngredientFields,
  toIngredientValues,
} from '@/features/inventory/ingredient-form';
import { dateSourceOptions } from '@/features/inventory/options';
import { formatQuantity } from '@/features/inventory/quantity';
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
    [6, 'use_soon'],
    [7, 'fresh'],
  ])('%i days away is %s', (days, status) => {
    expect(freshnessStatus(addDays(today, days), today)).toBe(status);
  });

  // 2026-12-30 is a Wednesday.
  it.each([
    [-3, 'dated 3 days ago'],
    [-1, 'dated yesterday'],
    [0, 'use today'],
    [1, 'use by tomorrow'],
    [2, 'use by Fri'],
    [6, 'use by Tue'],
    [7, '7 days left'],
    [33, 'use by Feb 1, 2027'],
  ])('%i days away reads "%s"', (days, text) => {
    expect(describeDate(addDays(today, days), today)).toBe(text);
  });
});

it('keeps food past its date apart from food to use this week', () => {
  const { soon, past } = splitShelf([dated(-9), dated(-1), dated(0), dated(6)], today);
  expect(past).toEqual([dated(-9), dated(-1)]);
  expect(soon).toEqual([dated(0), dated(6)]);
});

describe('ingredient form', () => {
  const values = { ...emptyIngredient, name: '  Spinach ' };

  it('keeps unknown amounts and dates unknown', () => {
    expect(toIngredientFields(ingredientSchema.parse(values))).toEqual({
      name: 'Spinach',
      brand: null,
      barcode: null,
      storage_location: 'refrigerator',
      spot: null,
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
      spot: 'Top shelf',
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
    expect(formatQuantity({ quantity: 2, unit: 'cup' })).toBe('2 cups');
    expect(formatQuantity({ quantity: 1, unit: 'Loaves' })).toBe('1 loaf');
    expect(formatQuantity({ quantity: 0.5, unit: 'bag' })).toBe('half a bag');
    expect(formatQuantity({ quantity: 0.5, unit: 'kg' })).toBe('0.5 kg');
  });
});

it('summarizes the kitchen in one sentence', () => {
  const summary = (tracked_ingredients: number, needs_attention: number, past = 0) =>
    summarizeKitchen({ tracked_ingredients, needs_attention }, past);
  expect(summary(1, 0)).toBe('1 thing in.');
  expect(summary(6, 2)).toBe('6 things in, 2 to use this week.');
  expect(summary(6, 3, 1)).toBe('6 things in, 2 to use this week, 1 past its date.');
  expect(summary(6, 2, 2)).toBe('6 things in, 2 past their date.');
});

it('searches for the text as typed, not as a pattern', () => {
  expect(toSearchPattern('  Whole   MILK ')).toBe('%whole milk%');
  expect(toSearchPattern('50%_\\')).toBe('%50\\%\\_\\\\%');
});
