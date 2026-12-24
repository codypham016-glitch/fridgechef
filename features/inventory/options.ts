import Apple from 'lucide-react-native/icons/apple';
import Beef from 'lucide-react-native/icons/beef';
import Carrot from 'lucide-react-native/icons/carrot';
import Cookie from 'lucide-react-native/icons/cookie';
import Croissant from 'lucide-react-native/icons/croissant';
import CupSoda from 'lucide-react-native/icons/cup-soda';
import Egg from 'lucide-react-native/icons/egg';
import Fish from 'lucide-react-native/icons/fish';
import Leaf from 'lucide-react-native/icons/leaf';
import Milk from 'lucide-react-native/icons/milk';
import Package from 'lucide-react-native/icons/package';
import Refrigerator from 'lucide-react-native/icons/refrigerator';
import Snowflake from 'lucide-react-native/icons/snowflake';
import Soup from 'lucide-react-native/icons/soup';
import UtensilsCrossed from 'lucide-react-native/icons/utensils-crossed';
import Wheat from 'lucide-react-native/icons/wheat';
import type { LucideIcon } from 'lucide-react-native';

import type {
  DateSource,
  IngredientCategory,
  StorageLocation,
  WasteReason,
} from '@/services/inventory';

export const storageLocations: Record<StorageLocation, { label: string; icon: LucideIcon }> = {
  refrigerator: { label: 'Refrigerator', icon: Refrigerator },
  freezer: { label: 'Freezer', icon: Snowflake },
  pantry: { label: 'Pantry', icon: Package },
};

export const ingredientCategories: Record<IngredientCategory, { label: string; icon: LucideIcon }> =
  {
    fruits: { label: 'Fruits', icon: Apple },
    vegetables: { label: 'Vegetables', icon: Carrot },
    meat: { label: 'Meat', icon: Beef },
    seafood: { label: 'Seafood', icon: Fish },
    dairy: { label: 'Dairy', icon: Milk },
    eggs: { label: 'Eggs', icon: Egg },
    grains: { label: 'Grains', icon: Wheat },
    pasta: { label: 'Pasta', icon: UtensilsCrossed },
    bread: { label: 'Bread', icon: Croissant },
    frozen_foods: { label: 'Frozen foods', icon: Snowflake },
    condiments: { label: 'Condiments', icon: Soup },
    spices: { label: 'Spices', icon: Leaf },
    beverages: { label: 'Beverages', icon: CupSoda },
    snacks: { label: 'Snacks', icon: Cookie },
    other: { label: 'Other', icon: Package },
  };

function toOptions<K extends string>(record: Record<K, { label: string }>) {
  return (Object.keys(record) as K[]).map((value) => ({ value, label: record[value].label }));
}

export const storageLocationOptions = toOptions(storageLocations);
export const ingredientCategoryOptions = toOptions(ingredientCategories);

const dateSources = {
  manufacturer_label: { label: 'Printed on the package' },
  user_entered: { label: 'My own estimate' },
  ai_estimated: { label: 'Estimated by AI' },
} as const satisfies Record<DateSource, unknown>;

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
