import { commonFoods, foodKey } from '@/features/shopping/foods';

/**
 * How to keep food fresh for longer. About quality only: never whether something is safe to eat.
 * From the storage guides of Seattle Public Utilities, the City of Portland, the Washington State
 * Department of Ecology and Mississippi State University Extension.
 */
const tips: readonly { foods: string; text: string }[] = [
  {
    foods: 'Strawberries, Raspberries, Blueberries, Blackberries, Berries',
    text: 'Keep them dry on a towel in the fridge. Wash them just before you eat them.',
  },
  {
    foods: 'Spinach, Lettuce, Kale, Arugula, Salad, Bok choy',
    text: 'Take off the band and keep the leaves in a closed box with a damp towel.',
  },
  {
    foods: 'Tomatoes',
    text: 'Leave them on the counter until ripe, then move them to the fridge.',
  },
  {
    foods: 'Avocados',
    text: 'Ripen on the counter, then refrigerate. Leave the pit in the half you keep.',
  },
  { foods: 'Milk', text: 'Keep it at the back of a low shelf. The door is the warmest spot.' },
  { foods: 'Bread, Sourdough', text: 'Freeze it in slices. They go straight into the toaster.' },
  {
    foods: 'Bananas',
    text: 'Keep them on the counter, away from other fruit. They ripen it faster.',
  },
  { foods: 'Mushrooms', text: 'Swap the plastic for a paper bag, and keep them in the fridge.' },
  {
    foods: 'Potatoes, Sweet potatoes, Onions, Garlic',
    text: 'Somewhere cool, dark and airy, not in the fridge.',
  },
  { foods: 'Carrots', text: 'Take off the greens. Keep them in a closed box with a dry towel.' },
  {
    foods: 'Cilantro, Parsley, Mint, Dill',
    text: 'Trim the stems and stand them in a glass of water in the fridge.',
  },
  { foods: 'Basil', text: 'Trim the stems and stand it in a glass of water on the counter.' },
  { foods: 'Broccoli', text: 'Wrap it in a damp towel and keep it in the crisper drawer.' },
  { foods: 'Butter', text: 'More than you need? Butter freezes well.' },
  { foods: 'Grapes', text: 'Wash them just before eating, and pick out any that have gone soft.' },
  { foods: 'Lemons, Limes', text: 'Loose in the crisper drawer.' },
];

/** Named after a food above, but kept in another way. */
const UNLIKE =
  'Apple butter, Cookie butter, Cashew butter, Sunflower seed butter, Condensed milk, Evaporated milk, Malted milk, Chocolate milk, Strawberry milk, Rice milk, Cashew milk, Pea milk, Macadamia milk, Garlic bread, Breath mints, Peeled garlic, Minced garlic, Fruit salad';

const byFood = new Map<string, string | null>([
  // The rest have none, so that "peanut butter" isn't taken for butter.
  ...[...commonFoods, ...UNLIKE.split(', ')].map((food) => [foodKey(food), null] as const),
  ...tips.flatMap(({ foods, text }) =>
    foods.split(', ').map((food) => [foodKey(food), text] as const),
  ),
]);

/** Kept some other way than fresh, so the tip for the fresh food would be wrong. */
const PRESERVED = /\b(canned|frozen|dried|pickled|cooked|powdered)\b/i;

/** Going by the end of the name, so "baby spinach" is spinach and "tomato sauce" has no tip. */
export function keepingTip(name: string): string | null {
  if (PRESERVED.test(name)) return null;
  const words = foodKey(name).split(' ');
  for (let start = 0; start < words.length; start++) {
    const tip = byFood.get(words.slice(start).join(' '));
    if (tip !== undefined) return tip;
  }
  return null;
}

/** The first few foods there is a tip for, each tip once. */
export function keepingTips<F extends { name: string }>(foods: readonly F[], limit: number) {
  const found = new Map<string, { food: F; tip: string }>();
  for (const food of foods) {
    const tip = keepingTip(food.name);
    if (tip && !found.has(tip)) found.set(tip, { food, tip });
    if (found.size === limit) break;
  }
  return [...found.values()];
}
