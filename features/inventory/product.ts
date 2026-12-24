import type { IngredientCategory, PreviousIngredient, StorageLocation } from '@/services/inventory';
import type { ProductDetails } from '@/services/open-food-facts';

import { emptyIngredient, type IngredientValues } from './ingredient-form';

export type ProductMatch =
  /** What this person saved the last time they scanned it, including their corrections. */
  | { source: 'history'; ingredient: PreviousIngredient }
  | { source: 'open_food_facts'; product: ProductDetails };

/** Where unopened packages of each category usually go. A starting point the user can change. */
const usualLocation: Record<IngredientCategory, StorageLocation> = {
  fruits: 'refrigerator',
  vegetables: 'refrigerator',
  meat: 'refrigerator',
  seafood: 'refrigerator',
  dairy: 'refrigerator',
  eggs: 'refrigerator',
  frozen_foods: 'freezer',
  grains: 'pantry',
  pasta: 'pantry',
  bread: 'pantry',
  condiments: 'pantry',
  spices: 'pantry',
  beverages: 'pantry',
  snacks: 'pantry',
  other: 'pantry',
};

/** Starts the form for a scanned product. The amount stays blank: only the user knows it. */
export function toScannedValues(barcode: string, match: ProductMatch | null): IngredientValues {
  const blank = { ...emptyIngredient, barcode };
  if (!match) return blank;
  if (match.source === 'history') {
    const { name, brand, category, storage_location } = match.ingredient;
    return { ...blank, name, brand: brand ?? '', category, location: storage_location };
  }
  const { name, brand, category, canned } = match.product;
  return {
    ...blank,
    name,
    brand: brand ?? '',
    ...(category && { category, location: canned ? 'pantry' : usualLocation[category] }),
  };
}
