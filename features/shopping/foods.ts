import type { IngredientCategory, StorageLocation } from '@/services/inventory';
import type { Aisle } from '@/services/shopping';
import { foodKey, groceries } from '@/features/groceries/catalog';

export type FoodKind = {
  aisle: Aisle;
  category: IngredientCategory;
  /** Null for things that are not food. */
  place: StorageLocation | null;
};

/**
 * Everyday groceries, for suggestions and for guessing an aisle and a storage place. Only a
 * starting point: people can change both, and their own history comes first.
 */
const groups: readonly (FoodKind & { names: string })[] = [
  {
    aisle: 'produce',
    category: 'fruits',
    place: 'refrigerator',
    names:
      'Apples, Grapes, Strawberries, Blueberries, Raspberries, Blackberries, Cherries, Kiwis, Pears, Oranges, Lemons, Limes, Grapefruit, Melon, Watermelon, Pineapple',
  },
  {
    aisle: 'produce',
    category: 'fruits',
    place: 'pantry',
    names: 'Bananas, Avocados, Mangoes, Peaches, Plums',
  },
  {
    aisle: 'produce',
    category: 'vegetables',
    place: 'refrigerator',
    names:
      'Spinach, Lettuce, Kale, Arugula, Salad, Cabbage, Bok choy, Broccoli, Cauliflower, Carrots, Celery, Cucumber, Zucchini, Bell pepper, Jalapeños, Green beans, Asparagus, Mushrooms, Corn, Peas, Eggplant, Leeks, Scallions, Green onions, Radishes, Beets, Brussels sprouts, Ginger, Cilantro, Parsley, Basil, Mint, Thyme, Rosemary, Dill, Bean sprouts',
  },
  {
    aisle: 'produce',
    category: 'vegetables',
    place: 'pantry',
    names:
      'Tomatoes, Potatoes, Sweet potatoes, Onions, Red onion, Garlic, Shallots, Squash, Pumpkin',
  },
  {
    aisle: 'meat_seafood',
    category: 'meat',
    place: 'refrigerator',
    names:
      'Chicken, Chicken breast, Chicken thighs, Chicken wings, Ground beef, Beef, Steak, Pork, Pork chops, Ground pork, Ground turkey, Turkey, Lamb, Bacon, Sausage, Ham, Hot dogs, Pepperoni, Salami, Deli meat',
  },
  {
    aisle: 'meat_seafood',
    category: 'seafood',
    place: 'refrigerator',
    names: 'Salmon, Shrimp, Cod, Tilapia, Fish, Crab, Scallops, Mussels, Clams',
  },
  {
    aisle: 'dairy',
    category: 'dairy',
    place: 'refrigerator',
    names:
      'Milk, Oat milk, Almond milk, Soy milk, Butter, Cheese, Cheddar, Mozzarella, Parmesan, Feta, Cream cheese, Cottage cheese, Yogurt, Greek yogurt, Sour cream, Heavy cream, Cream, Half and half, Buttermilk',
  },
  { aisle: 'dairy', category: 'eggs', place: 'refrigerator', names: 'Eggs' },
  { aisle: 'produce', category: 'other', place: 'refrigerator', names: 'Tofu, Tempeh, Hummus' },
  {
    aisle: 'bakery',
    category: 'bread',
    place: 'pantry',
    names:
      'Bread, Sourdough, Bagels, Buns, Burger buns, Rolls, Tortillas, Pita, Naan, Croissants, Muffins, English muffins',
  },
  {
    aisle: 'frozen',
    category: 'frozen_foods',
    place: 'freezer',
    names: 'Ice cream, Frozen pizza, Frozen berries, Frozen vegetables, Popsicles, Ice',
  },
  {
    aisle: 'pantry',
    category: 'grains',
    place: 'pantry',
    names:
      'Rice, Jasmine rice, Brown rice, Quinoa, Couscous, Oats, Oatmeal, Cereal, Granola, Flour, Cornmeal, Breadcrumbs',
  },
  {
    aisle: 'pantry',
    category: 'pasta',
    place: 'pantry',
    names: 'Pasta, Spaghetti, Penne, Macaroni, Noodles, Ramen',
  },
  {
    aisle: 'pantry',
    category: 'condiments',
    place: 'pantry',
    names:
      'Olive oil, Vegetable oil, Sesame oil, Vinegar, Soy sauce, Fish sauce, Hot sauce, Ketchup, Mustard, Mayonnaise, Barbecue sauce, Pasta sauce, Tomato sauce, Tomato paste, Salsa, Salad dressing, Maple syrup, Honey, Jam, Peanut butter, Almond butter',
  },
  {
    aisle: 'pantry',
    category: 'spices',
    place: 'pantry',
    names:
      'Salt, Pepper, Black pepper, Cumin, Paprika, Cinnamon, Oregano, Chili powder, Garlic powder, Onion powder, Curry powder, Turmeric, Bay leaves, Vanilla',
  },
  {
    aisle: 'pantry',
    category: 'beverages',
    place: 'pantry',
    names: 'Coffee, Tea, Soda, Sparkling water, Water, Wine, Beer',
  },
  {
    aisle: 'pantry',
    category: 'beverages',
    place: 'refrigerator',
    names: 'Juice, Orange juice, Apple juice, Kombucha',
  },
  {
    aisle: 'pantry',
    category: 'snacks',
    place: 'pantry',
    names:
      'Chips, Crackers, Cookies, Popcorn, Pretzels, Nuts, Almonds, Cashews, Peanuts, Walnuts, Chocolate, Candy, Granola bars, Raisins',
  },
  {
    aisle: 'pantry',
    category: 'other',
    place: 'pantry',
    names:
      'Beans, Black beans, Kidney beans, Chickpeas, Lentils, Canned tomatoes, Canned tuna, Tuna, Soup, Chicken broth, Vegetable broth, Broth, Stock, Coconut milk, Sugar, Brown sugar, Powdered sugar, Baking powder, Baking soda, Yeast, Cornstarch, Chocolate chips',
  },
  {
    aisle: 'other',
    category: 'other',
    place: null,
    names:
      'Paper towels, Toilet paper, Tissues, Napkins, Dish soap, Hand soap, Soap, Laundry detergent, Detergent, Sponges, Trash bags, Aluminum foil, Foil, Plastic wrap, Parchment paper, Shampoo, Toothpaste, Batteries, Light bulbs, Cat food, Dog food, Cat litter',
  },
];

export { foodKey };

const everyday = groups.flatMap(({ names, ...kind }) =>
  names.split(', ').map((name) => ({ name, words: foodKey(name).split(' '), kind })),
);
const everydayKeys = new Set(everyday.map(({ words }) => words.join(' ')));

/** Everyday names first, then every type in the grocery list, such as "Whole milk". */
const foods = [
  ...everyday,
  ...groceries
    .filter(({ key }) => !everydayKeys.has(key))
    .map(({ name, key, aisle, category, place }) => ({
      name,
      words: key.split(' '),
      kind: { aisle, category, place } satisfies FoodKind,
    })),
];

/** Everyday foods by their plain names. */
export const commonFoods: readonly string[] = everyday.map((food) => food.name);
/** Those, and all their types. */
export const allFoods: readonly string[] = foods.map((food) => food.name);

const CANS = ['can', 'tin', 'jar'];
/** Where something in an aisle is usually kept, when nothing else is known about it. */
const byAisle: Record<Aisle, FoodKind> = {
  produce: { aisle: 'produce', category: 'vegetables', place: 'refrigerator' },
  meat_seafood: { aisle: 'meat_seafood', category: 'meat', place: 'refrigerator' },
  dairy: { aisle: 'dairy', category: 'dairy', place: 'refrigerator' },
  bakery: { aisle: 'bakery', category: 'bread', place: 'pantry' },
  frozen: { aisle: 'frozen', category: 'frozen_foods', place: 'freezer' },
  pantry: { aisle: 'pantry', category: 'other', place: 'pantry' },
  other: { aisle: 'other', category: 'other', place: 'pantry' },
};

export const kindForAisle = (aisle: Aisle): FoodKind => byAisle[aisle];

/**
 * The best guess for a food, or null when nothing in it is familiar. English names end with what
 * the thing is, so "chicken broth" is broth and "organic baby spinach" is spinach.
 */
export function classifyFood(name: string, unit: string | null = null): FoodKind | null {
  const words = foodKey(name).split(' ');
  if (words.includes('frozen')) return byAisle.frozen;

  let best: { end: number; length: number; kind: FoodKind } | null = null;
  for (const food of foods) {
    const length = food.words.length;
    for (let end = words.length; end >= length; end--) {
      if (!food.words.every((word, index) => word === words[end - length + index])) continue;
      if (!best || end > best.end || (end === best.end && length > best.length)) {
        best = { end, length, kind: food.kind };
      }
      break;
    }
  }
  if (!best) return null;
  const isFresh = best.kind.aisle === 'produce' || best.kind.aisle === 'meat_seafood';
  const preserved =
    words.includes('canned') || words.includes('dried') || CANS.includes(unit ?? '');
  return isFresh && preserved
    ? { aisle: 'pantry', category: best.kind.category, place: 'pantry' }
    : best.kind;
}
