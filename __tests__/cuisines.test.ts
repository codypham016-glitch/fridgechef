import { cookbook } from '@/constants/cookbook';
import { mealPhotos } from '@/constants/meal-photos';
import { allCuisines, chosenCuisines, cuisinesOf } from '@/features/cuisines/cuisine-of';
import {
  basicsFor,
  coverOf,
  describeProgress,
  dishesOf,
  findCuisine,
  progressIn,
  toggleCuisine,
} from '@/features/cuisines/cuisines';
import {
  conflictsWith,
  filterCards,
  noFilters,
  rankCards,
  toCards,
} from '@/features/recipes/browse';
import { cookbookFor } from '@/features/recipes/cookbook';
import { startingWishes, toRecipeWishes } from '@/features/recipes/wishes';
import { choicesFor, reasonsFor } from '@/features/today/today';
import type { Account } from '@/services/account';
import type { CookedMeal } from '@/services/cooking';
import type { StockItem } from '@/services/shopping';

const TODAY = '2026-12-26';
const nobody = { allergies: [], dietary_preferences: [], disliked_ingredients: [] };
const book = cookbookFor('someone');
const stock = [
  'Eggs',
  'Rice',
  'Onion',
  'Garlic',
  'Soy sauce',
  'Olive oil',
  'Tomatoes',
  'Lemon',
].map(
  (name) =>
    ({
      id: name,
      name,
      quantity: null,
      unit: null,
      expiration_date: null,
      consumed_at: null,
      category: 'other',
    }) as unknown as StockItem,
);
const cards = toCards(book, stock, nobody, TODAY);
const greek = findCuisine('greek')!;
const cooked = (id: string) => ({ recipe_id: id }) as CookedMeal;

describe('the cuisines', () => {
  it('has a real photo and at least three dishes for each', () => {
    for (const cuisine of allCuisines) {
      expect(cookbook.map(({ slug }) => slug)).toContain(cuisine.cover);
      expect(coverOf(cuisine)).toBe(mealPhotos[cuisine.cover]);
      expect(dishesOf(cards, cuisine.id).length).toBeGreaterThanOrEqual(3);
    }
  });

  it('gives every dish of the cookbook a cuisine', () => {
    for (const recipe of book) expect(cuisinesOf(recipe).length).toBeGreaterThan(0);
  });

  it('knows the cuisine of our own dishes only', () => {
    expect(cuisinesOf({ title: ' greek SALAD ' })).toContain('greek');
    expect(cuisinesOf({ title: 'Grandma’s Greek stew' })).toEqual([]);
  });

  it('is chosen by name and leaves names it does not know alone', () => {
    const stored = toggleCuisine(['Peruvian'], 'Greek');
    expect(stored).toEqual(['Peruvian', 'Greek']);
    expect(chosenCuisines({ favorite_cuisines: stored })).toEqual([greek]);
    expect(toggleCuisine(stored, 'Greek')).toEqual(['Peruvian']);
  });

  it('goes from easy to hard and says what to cook next', () => {
    const dishes = dishesOf(cards, 'french');
    const steps = dishes.map(({ recipe }) => ['easy', 'medium', 'hard'].indexOf(recipe.difficulty));
    expect(steps).toEqual([...steps].sort());

    const first = progressIn(dishes, [cooked(dishes[0]!.recipe.id), cooked('another')]);
    expect(first.done).toBe(1);
    expect(first.next).toBe(dishes[1]);
    const all = progressIn(
      dishes,
      dishes.map(({ recipe }) => cooked(recipe.id)),
    );
    expect(all.next).toBeNull();
    expect(describeProgress(0, 7)).toBe('7 dishes');
    expect(describeProgress(2, 7)).toBe('2 of 7 cooked');
    expect(describeProgress(7, 7)).toBe('All 7 cooked');
  });

  it('leaves basics out that someone can not have', () => {
    const names = (limits: typeof nobody) =>
      basicsFor(greek, limits).ingredients.map((one) => one.ingredient_name);
    expect(names(nobody)).toEqual([...greek.basics]);
    expect(names({ ...nobody, dietary_preferences: ['Vegan'] as never[] })).not.toContain('Feta');
  });
});

describe('specializing', () => {
  it('filters the recipes by cuisine', () => {
    const shown = filterCards(cards, 'all', { ...noFilters, cuisine: 'greek' });
    expect(shown.length).toBe(dishesOf(cards, 'greek').length);
    expect(shown.length).toBeLessThan(cards.length);
  });

  it('moves a chosen cuisine up, but not past what is much easier to make', () => {
    const place = (favorites: Parameters<typeof rankCards>[1]) =>
      rankCards(cards, favorites).findIndex(({ recipe }) => recipe.title === 'Greek salad');
    expect(place([greek])).toBeLessThan(place([]));

    const [first] = rankCards(cards, [greek]);
    const least = Math.min(
      ...cards.filter((c) => c.match.have > 0).map((c) => c.match.missing.length),
    );
    expect(first!.match.missing.length).toBeLessThanOrEqual(least + 2);
  });

  it('says on Today why the dish was chosen', () => {
    const salad = cards.find(({ recipe }) => recipe.title === 'Greek salad')!;
    expect(reasonsFor(salad, false, [greek])).toContain('Greek, one of your cuisines');
    expect(reasonsFor(salad, false)).not.toContain('Greek, one of your cuisines');
  });

  it('never suggests a dish that breaks an allergy because of its cuisine', () => {
    const limits = { ...nobody, allergies: ['Milk'] as never[] };
    for (const { recipe } of choicesFor(cards, limits, 'lunch', [], [greek])) {
      expect(conflictsWith(recipe, limits)).toEqual([]);
    }
  });

  it('asks for new recipes of one cuisine only when one is chosen', () => {
    const account = {
      profile: { household_size: 2, cooking_experience: null },
      preferences: { preferred_cooking_minutes: null, kitchen_equipment: [] },
    } as unknown as Account;
    expect(toRecipeWishes(startingWishes(account, [], 'Greek'), TODAY).cuisine).toBe('Greek');
    expect(toRecipeWishes(startingWishes(account, []), TODAY)).not.toHaveProperty('cuisine');
  });
});

describe('allergies in the new dishes', () => {
  it.each([
    ['Tiramisu', ['Milk', 'Eggs', 'Wheat']],
    ['Baklava', ['Tree nuts', 'Wheat']],
    ['Hummus', ['Sesame']],
    ['Pad thai with shrimp', ['Shellfish', 'Peanuts', 'Fish']],
    ['Palak paneer', ['Milk']],
    ['Pork gyoza', ['Wheat', 'Soy']],
  ])('%s is marked', (title, allergies) => {
    const dish = book.find((recipe) => recipe.title === title)!;
    for (const allergy of allergies) {
      expect(conflictsWith(dish, { ...nobody, allergies: [allergy] as never[] })).not.toEqual([]);
    }
  });
});
