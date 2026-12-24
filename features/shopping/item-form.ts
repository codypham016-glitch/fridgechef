import { z } from 'zod';

import { toSingularUnit } from '@/features/inventory/quantity';
import { ingredientSchema } from '@/features/inventory/ingredient-form';
import type { ShoppingItem, ShoppingItemFields } from '@/services/shopping';

const { name, quantity, unit } = ingredientSchema.shape;

export const itemSchema = z
  .object({
    name,
    quantity,
    unit,
    aisle: z.enum(['produce', 'meat_seafood', 'dairy', 'bakery', 'frozen', 'pantry', 'other']),
    cost: z
      .string()
      .trim()
      .regex(/^(\d{1,6}(\.\d{1,2})?)?$/, 'Enter an amount like 4 or 4.50, or leave it blank.'),
  })
  .refine((values) => values.unit === '' || values.quantity !== '', {
    path: ['quantity'],
    message: 'Add an amount to go with the unit.',
  });

export type ItemValues = z.infer<typeof itemSchema>;

export function toItemValues(item: ShoppingItem): ItemValues {
  return {
    name: item.ingredient_name,
    quantity: item.quantity?.toString() ?? '',
    unit: item.unit ?? '',
    aisle: item.category,
    cost: item.estimated_price?.toFixed(2) ?? '',
  };
}

export function toItemFields(values: ItemValues): ShoppingItemFields {
  return {
    ingredient_name: values.name,
    quantity: values.quantity === '' ? null : Number(values.quantity),
    unit: values.unit === '' ? null : toSingularUnit(values.unit),
    category: values.aisle,
    estimated_price: values.cost === '' ? null : Number(values.cost),
  };
}

export const savedListSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(120, 'Use 120 characters or fewer.'),
});
