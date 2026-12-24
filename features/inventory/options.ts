import type {
  DateSource,
  IngredientCategory,
  IngredientSort,
  StorageLocation,
  WasteReason,
} from '@/services/inventory';

export const storageLocations: Record<StorageLocation, { label: string }> = {
  refrigerator: { label: 'Refrigerator' },
  freezer: { label: 'Freezer' },
  pantry: { label: 'Pantry' },
};

export const ingredientCategories: Record<IngredientCategory, { label: string }> = {
  fruits: { label: 'Fruits' },
  vegetables: { label: 'Vegetables' },
  meat: { label: 'Meat' },
  seafood: { label: 'Seafood' },
  dairy: { label: 'Dairy' },
  eggs: { label: 'Eggs' },
  grains: { label: 'Grains' },
  pasta: { label: 'Pasta' },
  bread: { label: 'Bread' },
  frozen_foods: { label: 'Frozen foods' },
  condiments: { label: 'Condiments' },
  spices: { label: 'Spices' },
  beverages: { label: 'Beverages' },
  snacks: { label: 'Snacks' },
  other: { label: 'Other' },
};

function toOptions<K extends string>(record: Record<K, { label: string }>) {
  return (Object.keys(record) as K[]).map((value) => ({ value, label: record[value].label }));
}

export const sortOptions: readonly { value: IngredientSort; label: string }[] = [
  { value: 'name', label: 'A to Z' },
  { value: 'date', label: 'Soonest date' },
];

export const storageLocationOptions = toOptions(storageLocations);
export const ingredientCategoryOptions = toOptions(ingredientCategories);

const dateSources = {
  manufacturer_label: { label: 'On the package' },
  user_entered: { label: 'My own estimate' },
  ai_estimated: { label: 'Estimated by AI' },
} as const satisfies Record<DateSource, unknown>;

export const dateSourceLabel = (source: DateSource) => dateSources[source].label;

/** "Estimated by AI" is only ever set by the app, so it is offered only while it is true. */
export function dateSourceOptions(current: DateSource) {
  return toOptions(dateSources).filter(
    ({ value }) => value !== 'ai_estimated' || current === 'ai_estimated',
  );
}

export const wasteReasonOptions: readonly { value: WasteReason; label: string }[] = [
  { value: 'expired', label: 'Past its date' },
  { value: 'spoiled', label: 'Went bad' },
  { value: 'leftover', label: "Leftovers we didn't eat" },
  { value: 'disliked', label: "Didn't like it" },
  { value: 'other', label: 'Something else' },
];
