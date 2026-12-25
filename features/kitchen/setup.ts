import type { Preferences } from '@/services/account';
import type { StorageLocation } from '@/services/inventory';
import type { Recipe } from '@/services/recipes';

/** What makes someone's kitchen theirs. Empty always means that they haven't told us. */
export type KitchenSetup = Pick<
  Preferences,
  | 'kitchen_equipment'
  | 'always_home'
  | 'refrigerator_spots'
  | 'freezer_spots'
  | 'pantry_spots'
  | 'kitchen_notes'
>;

export const MAX_NOTES = 600;
export const MAX_SPOTS = 12;
export const MAX_ALWAYS_HOME = 60;
export const MAX_SPOT_NAME = 40;

/** How a recipe names each appliance. No pattern where recipes hardly ever do. */
const appliances = [
  { label: 'Stovetop', named: null },
  {
    label: 'Oven',
    named: /(?<!microwave |dutch |toaster )\boven\b(?! mitt| glove|-?safe|-?proof)/i,
  },
  { label: 'Microwave', named: /\bmicrowave\b(?!-?safe)/i },
  { label: 'Toaster', named: /\btoaster\b/i },
  { label: 'Air fryer', named: /\bair.?fryer\b/i },
  { label: 'Slow cooker', named: /\b(slow cooker|crock.?pot)\b/i },
  { label: 'Pressure cooker', named: /\b(pressure cooker|instant pot)\b/i },
  { label: 'Rice cooker', named: /\brice cooker\b/i },
  { label: 'Blender', named: /\bblender\b/i },
  { label: 'Food processor', named: /\bfood processor\b/i },
  { label: 'Mixer', named: /\bmixer\b/i },
  { label: 'Grill', named: /\b(?<!pan )grill\b(?! pan)/i },
] as const;

export const applianceOptions = appliances.map(({ label }) => ({ value: label as string, label }));

/** Food many people never run out of. Anything else can be typed in. */
export const alwaysHomeOptions = [
  'Olive oil',
  'Vegetable oil',
  'Butter',
  'Garlic',
  'Onions',
  'Flour',
  'Sugar',
  'Rice',
  'Pasta',
  'Soy sauce',
  'Vinegar',
  'Honey',
] as const;

/** Appliances a recipe asks for that aren't in this kitchen. None while nobody told us what is. */
export function lacksFor(recipe: Pick<Recipe, 'equipment'>, owned: readonly string[]): string[] {
  if (owned.length === 0) return [];
  return appliances
    .filter(
      ({ label, named }) =>
        named && !owned.includes(label) && recipe.equipment.some((tool) => named.test(tool)),
    )
    .map(({ label }) => label);
}

export const spotsIn = (place: StorageLocation, setup: KitchenSetup): readonly string[] =>
  setup[`${place}_spots`];

/** Places with something in them, in the order someone named them. Food in no named place comes first. */
export function groupBySpot<Item extends { spot: string | null }>(
  items: readonly Item[],
  named: readonly string[],
): { spot: string | null; items: Item[] }[] {
  const used = [...new Set(items.map((item) => item.spot ?? null))];
  const rank = (spot: string | null) => {
    if (spot === null) return -1;
    const index = named.indexOf(spot);
    return index === -1 ? named.length : index;
  };
  return used
    .sort((a, b) => rank(a) - rank(b) || (a ?? '').localeCompare(b ?? ''))
    .map((spot) => ({ spot, items: items.filter((item) => (item.spot ?? null) === spot) }));
}

/** Allergies belong where every recipe is checked against them. Notes only guide the AI. */
export const soundsLikeAllergy = (notes: string) =>
  /allerg|intoleran|c(o)?eliac|anaphyla|epi.?pen/i.test(notes);

export const isDescribed = (setup: KitchenSetup) =>
  setup.kitchen_notes !== '' ||
  [
    setup.kitchen_equipment,
    setup.always_home,
    setup.refrigerator_spots,
    setup.freezer_spots,
    setup.pantry_spots,
  ].some((list) => list.length > 0);
