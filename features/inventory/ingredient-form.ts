import { z } from 'zod';

import { splitBrand } from '@/features/groceries/catalog';
import type { Ingredient, IngredientFields } from '@/services/inventory';
import { isDateKey } from '@/utils/dates';

export const ingredientSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter a name.').max(120, 'Use 120 characters or fewer.'),
    brand: z.string().trim().max(120, 'Use 120 characters or fewer.'),
    /** Set by scanning, never typed into the form. */
    barcode: z.string(),
    location: z.enum(['refrigerator', 'freezer', 'pantry']),
    /** One of their own places there, or blank. */
    spot: z.string(),
    category: z.enum([
      'fruits',
      'vegetables',
      'meat',
      'seafood',
      'dairy',
      'eggs',
      'grains',
      'pasta',
      'bread',
      'frozen_foods',
      'condiments',
      'spices',
      'beverages',
      'snacks',
      'other',
    ]),
    quantity: z
      .string()
      .trim()
      .regex(/^(\d{1,7}(\.\d{1,3})?)?$/, 'Enter a number like 2 or 0.5, or leave it blank.')
      .refine((value) => value === '' || Number(value) > 0, 'Enter a number above zero.'),
    unit: z.string().trim().max(24, 'Use 24 characters or fewer.'),
    expirationDate: z
      .string()
      .refine((value) => value === '' || isDateKey(value), 'Choose a valid date.'),
    dateSource: z.enum(['manufacturer_label', 'user_entered', 'ai_estimated']),
    purchaseDate: z
      .string()
      .refine((value) => value === '' || isDateKey(value), 'Choose a valid date.'),
    notes: z.string().trim().max(1000, 'Use 1,000 characters or fewer.'),
  })
  .refine((values) => values.unit === '' || values.quantity !== '', {
    path: ['quantity'],
    message: 'Add an amount to go with the unit.',
  });

/** Unfinished input, as it was kept on the device. Its words may not be valid yet. */
export const draftSchema = z
  .object({
    name: z.string(),
    brand: z.string(),
    location: ingredientSchema.shape.location,
    spot: z.string(),
    category: ingredientSchema.shape.category,
    quantity: z.string(),
    unit: z.string(),
    expirationDate: z.string(),
    dateSource: ingredientSchema.shape.dateSource,
    purchaseDate: z.string(),
    notes: z.string(),
  })
  .partial();

export type IngredientValues = z.infer<typeof ingredientSchema>;

export const emptyIngredient: IngredientValues = {
  name: '',
  brand: '',
  barcode: '',
  location: 'refrigerator',
  spot: '',
  category: 'other',
  quantity: '',
  unit: '',
  expirationDate: '',
  dateSource: 'manufacturer_label',
  purchaseDate: '',
  notes: '',
};

/** A shopping list has one line for both, so food put away from it can have its brand in its name. */
export const nameAndBrand = ({ name, brand }: Pick<Ingredient, 'name' | 'brand'>) =>
  brand ? { name, brand } : splitBrand(name);

export function toIngredientValues(ingredient: Ingredient): IngredientValues {
  const { name, brand } = nameAndBrand(ingredient);
  return {
    name,
    brand: brand ?? '',
    barcode: ingredient.barcode ?? '',
    location: ingredient.storage_location,
    spot: ingredient.spot ?? '',
    category: ingredient.category,
    quantity: ingredient.quantity?.toString() ?? '',
    unit: ingredient.unit ?? '',
    expirationDate: ingredient.expiration_date ?? '',
    dateSource: ingredient.expiration_date_type ?? emptyIngredient.dateSource,
    purchaseDate: ingredient.purchase_date ?? '',
    notes: ingredient.notes ?? '',
  };
}

/** Blank answers are stored as unknown, never as a guess. */
export function toIngredientFields(values: IngredientValues): IngredientFields {
  return {
    name: values.name,
    brand: values.brand === '' ? null : values.brand,
    barcode: values.barcode === '' ? null : values.barcode,
    storage_location: values.location,
    spot: values.spot === '' ? null : values.spot,
    category: values.category,
    quantity: values.quantity === '' ? null : Number(values.quantity),
    unit: values.unit === '' ? null : values.unit,
    expiration_date: values.expirationDate === '' ? null : values.expirationDate,
    expiration_date_type: values.expirationDate === '' ? null : values.dateSource,
    purchase_date: values.purchaseDate === '' ? null : values.purchaseDate,
    notes: values.notes === '' ? null : values.notes,
  };
}
