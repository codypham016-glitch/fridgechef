import {
  describeMatch,
  describeMissing,
  filterCards,
  findUnlockers,
  formatMinutes,
  noFilters,
  pickForToday,
  toCards,
} from '@/features/recipes/browse';
import { availabilityOf, matchKey, matchRecipe, toShopping } from '@/features/recipes/match';
import { formatAmount } from '@/features/recipes/units';
import {
  describeUnchecked,
  recipeErrorMessage,
  startingWishes,
  toRecipeWishes,
} from '@/features/recipes/wishes';
import type { Account } from '@/services/account';
import { AiError } from '@/services/ai';
import type { Recipe, RecipeIngredient } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';

import {
  cleanRecipes,
  type Limits,
  type RawRecipe,
} from '../supabase/functions/_shared/clean-recipes';

const TODAY = '2026-12-24';

const needs = (
  name: string,
  quantity: number | null = null,
  unit: string | null = null,
  changes: Partial<RecipeIngredient> = {},
): RecipeIngredient => ({
  id: name,
  ingredient_name: name,
  quantity,
  unit,
  is_essential: true,
  swap: null,
  ...changes,
});
const recipe = (ingredients: RecipeIngredient[], changes: Partial<Recipe> = {}): Recipe => ({
  id: 'r',
  title: 'Dinner',
  description: '',
  meals: ['dinner'],
  prep_minutes: 10,
  cook_minutes: 15,
  difficulty: 'easy',
  servings: 2,
  equipment: [],
  source: 'ai',
  is_favorite: false,
  created_at: '2026-12-24T10:00:00Z',
  steps: [{ text: 'Cook it.', timer_seconds: null }],
  ingredients,
  ...changes,
});
const owned = (
  name: string,
  quantity: number | null = null,
  unit: string | null = null,
  changes: Partial<StockItem> = {},
): StockItem => ({
  id: name,
  name,
  quantity,
  unit,
  category: 'other',
  storage_location: 'pantry',
  expiration_date: null,
  consumed_at: null,
  ...changes,
});
const statusOf = (need: RecipeIngredient, stock: StockItem[], servings?: number) =>
  matchRecipe(recipe([need]), stock, TODAY, servings).ingredients[0]!.status;

describe('comparing a recipe with the kitchen', () => {
  test('amounts are converted and added up', () => {
    expect(statusOf(needs('Rice', 500, 'g'), [owned('Rice', 2, 'kg')])).toBe('have');
    expect(statusOf(needs('Milk', 1, 'cup'), [owned('Milk', 200, 'ml')])).toBe('short');
    expect(
      statusOf(needs('Milk', 1, 'cup'), [owned('Milk', 200, 'ml'), owned('milk', 0.1, 'l')]),
    ).toBe('have');
    expect(statusOf(needs('Chicken', 1, 'lb'), [owned('Chicken', 450, 'g')])).toBe('have');
    expect(statusOf(needs('Eggs', 3), [owned('Eggs', 2)])).toBe('short');
    expect(statusOf(needs('Eggs', 3, 'pieces'), [owned('Eggs', 6)])).toBe('have');
  });

  test('more servings need more', () => {
    const need = needs('Eggs', 2);
    expect(statusOf(need, [owned('Eggs', 3)])).toBe('have');
    expect(statusOf(need, [owned('Eggs', 3)], 4)).toBe('short');
  });

  test('an unknown or different measure is something to check, never a promise', () => {
    expect(statusOf(needs('Rice', 200, 'g'), [owned('Rice')])).toBe('check');
    expect(statusOf(needs('Spinach', 200, 'g'), [owned('Spinach', 1, 'bag')])).toBe('check');
  });

  test('food past its date, used up or merely similar does not count', () => {
    const past = { expiration_date: '2026-12-23' };
    expect(statusOf(needs('Sour cream'), [owned('Sour cream', null, null, past)])).toBe('past');
    expect(statusOf(needs('Milk'), [owned('Milk', 1, 'l', { consumed_at: 'x' })])).toBe('missing');
    for (const [need, similar] of [
      ['Milk', 'Oat milk'],
      ['Butter', 'Peanut butter'],
      ['Flour', 'Almond flour'],
      ['Cream', 'Sour cream'],
      ['Chicken', 'Chicken broth'],
    ]) {
      expect([similar, statusOf(needs(need!), [owned(similar!)])]).toEqual([similar, 'missing']);
    }
  });

  test('a describing word does not get in the way', () => {
    expect(matchKey('Baby Spinach, chopped')).toBe(matchKey('spinach'));
    expect(matchKey('Fresh')).toBe('fresh');
    expect(statusOf(needs('Rice'), [owned('Jasmine rice')])).toBe('have');
  });

  test('counts essentials only, and never salt, pepper or water', () => {
    const match = matchRecipe(
      recipe([
        needs('Salt'),
        needs('Water', 1, 'l'),
        needs('Eggs', 2),
        needs('Chives', null, null, { is_essential: false }),
        needs('Feta'),
      ]),
      [owned('Eggs', 6, null, { expiration_date: '2026-12-26' })],
      TODAY,
    );
    expect(match).toMatchObject({ total: 2, have: 1, usesSoon: ['Eggs'] });
    expect(match.missing.map((item) => item.ingredient_name)).toEqual(['Feta']);
    expect(availabilityOf(match)).toBe('almost');
  });
});

describe('shopping for a recipe', () => {
  const known = { list: [], purchases: [], stock: [] };
  test('buys the shortfall, and whole things', () => {
    const { missing } = matchRecipe(
      recipe([
        needs('Rice', 500, 'g'),
        needs('Onion', 0.5),
        needs('Butter', 2, 'tbsp'),
        needs('Garlic', 3, 'cloves'),
      ]),
      [owned('Rice', 200, 'g')],
      TODAY,
    );
    expect(toShopping(missing, known)).toEqual([
      { name: 'Rice', category: 'pantry', quantity: 300, unit: 'g' },
      { name: 'Onion', category: 'produce', quantity: 1, unit: null },
      { name: 'Butter', category: 'dairy', quantity: null, unit: null },
      { name: 'Garlic', category: 'produce', quantity: null, unit: null },
    ]);
  });

  test('leaves out what is already on the list, but not what was crossed off', () => {
    const { missing } = matchRecipe(recipe([needs('Feta'), needs('Basil')]), [], TODAY);
    const line = (name: string, bought: boolean) =>
      ({ ingredient_name: name, is_purchased: bought }) as never;
    const items = toShopping(missing, {
      ...known,
      list: [line('feta', false), line('Basil', true)],
    });
    expect(items.map((item) => item.name)).toEqual(['Basil']);
  });
});

test('amounts read as a cook would say them', () => {
  expect(formatAmount(1.5, 'cup')).toBe('1 1/2 cups');
  expect(formatAmount(0.5, 'tsp')).toBe('1/2 tsp');
  expect(formatAmount(2 / 3, 'cup')).toBe('2/3 cup');
  expect(formatAmount(133.4, 'g')).toBe('133 g');
  expect(formatAmount(0.01, null)).toBe('1/4');
  expect(formatAmount(1.999, null)).toBe('2');
  expect(formatAmount(null, null)).toBeNull();
  expect(formatMinutes(25)).toBe('25 min');
  expect(formatMinutes(60)).toBe('1 hr');
  expect(formatMinutes(70)).toBe('1 hr 10 min');
});

describe('which recipes are shown', () => {
  const none = { allergies: [], dietary_preferences: [], disliked_ingredients: [] };
  const stock = [owned('Eggs', 6, null, { expiration_date: '2026-12-25' }), owned('Rice')];
  const all = [
    recipe([needs('Eggs', 2)], { id: 'eggs' }),
    recipe([needs('Rice'), needs('Feta')], { id: 'feta', cook_minutes: 40, meals: ['lunch'] }),
    recipe([needs('Beef'), needs('Beans'), needs('Corn')], {
      id: 'chili',
      difficulty: 'hard',
      is_favorite: true,
    }),
  ];
  const ids = (cards: { recipe: Recipe }[]) => cards.map((card) => card.recipe.id);

  test('views and filters', () => {
    const cards = toCards(all, stock, none, TODAY);
    expect(ids(filterCards(cards, 'all', noFilters))).toEqual(['eggs', 'feta', 'chili']);
    expect(ids(filterCards(cards, 'ready', noFilters))).toEqual(['eggs']);
    expect(ids(filterCards(cards, 'almost', noFilters))).toEqual(['feta']);
    expect(ids(filterCards(cards, 'soon', noFilters))).toEqual(['eggs']);
    expect(ids(filterCards(cards, 'saved', noFilters))).toEqual(['chili']);
    expect(
      ids(filterCards(cards, 'all', { ...noFilters, maxMinutes: 30, easyOnly: true })),
    ).toEqual(['eggs']);
    expect(ids(filterCards(cards, 'all', { ...noFilters, diets: ['Vegetarian'] }))).toEqual([
      'eggs',
      'feta',
    ]);
    expect(ids(filterCards(cards, 'all', { ...noFilters, meal: 'lunch' }))).toEqual(['feta']);
  });

  test('a new allergy hides suggestions at once, keeps saved ones, and never suggests either', () => {
    const limits = { ...none, allergies: ['Eggs'], dietary_preferences: ['Vegetarian'] };
    const cards = toCards(all, stock, limits, TODAY);
    expect(ids(cards)).toEqual(['feta', 'chili']);
    expect(ids(pickForToday(cards, limits, 3))).toEqual(['feta']);
  });

  test('"Do you have?" names what would open the most recipes', () => {
    const more = [
      ...all,
      recipe([needs('Rice'), needs('feta cheese', 1, 'cup', { ingredient_name: 'Feta' })], {
        id: 'feta-rice',
      }),
      recipe([needs('Eggs', 2), needs('Chives')], { id: 'chives' }),
      // Two things short: buying one of them would not be enough.
      recipe([needs('Feta'), needs('Olives')], { id: 'two' }),
    ];
    expect(findUnlockers(toCards(more, stock, none, TODAY), none)).toEqual([
      { name: 'Feta', unlocks: 2, wanted: 3 },
      { name: 'Chives', unlocks: 1, wanted: 1 },
    ]);
  });

  test('"Do you have?" skips food that is short or past its date, and recipes that break a limit', () => {
    const fewEggs = [owned('Eggs', 1), owned('Rice')];
    const cards = toCards([recipe([needs('Eggs', 2), needs('Chives')])], fewEggs, none, TODAY);
    expect(findUnlockers(cards, none)).toEqual([]);

    const limits = { ...none, allergies: ['Dairy'] };
    const saved = recipe([needs('Rice'), needs('Feta')], { is_favorite: true });
    expect(findUnlockers(toCards([saved], stock, limits, TODAY), limits)).toEqual([]);
  });

  test('today starts with what needs the least shopping', () => {
    expect(ids(pickForToday(toCards(all, stock, none, TODAY), none, 2))).toEqual(['eggs', 'feta']);
  });

  test('in words', () => {
    expect(describeMatch({ have: 4, total: 4 })).toBe('You have all 4 ingredients');
    expect(describeMatch({ have: 3, total: 5 })).toBe('You have 3 of 5');
    expect(describeMissing([needs('Feta'), needs('Basil')])).toBe('To buy: Feta, Basil');
    expect(describeMissing([needs('a'), needs('b'), needs('c')])).toBe('3 things to buy');
    expect(describeMissing([])).toBeNull();
  });
});

describe('answers from the AI', () => {
  const limits: Limits = {
    servings: 2,
    maxMinutes: 30,
    easyOnly: false,
    allergies: [],
    diets: [],
    dislikes: [],
  };
  const raw = (changes: Partial<RawRecipe> = {}): RawRecipe => ({
    title: 'Spinach eggs',
    description: 'Soft eggs.',
    meals: ['breakfast', 'breakfast'],
    prep_minutes: 5,
    cook_minutes: 10,
    difficulty: 'easy',
    equipment: ['Frying pan'],
    ingredients: [{ name: ' Eggs ', quantity: 4, unit: null, essential: true, swap: null }],
    steps: [{ text: 'Cook the eggs.', timer_minutes: 3 }],
    contains: ['Eggs'],
    ...changes,
  });
  const count = (recipe: RawRecipe, changes: Partial<Limits> = {}) =>
    cleanRecipes([recipe], { ...limits, ...changes }).length;
  const extra = (name: string, swap: string | null = null) => ({
    ingredients: [...raw().ingredients, { name, quantity: 1, unit: null, essential: false, swap }],
  });

  test('a good one is tidied and kept', () => {
    expect(cleanRecipes([raw()], limits)[0]).toMatchObject({
      servings: 2,
      meals: ['breakfast'],
      ingredients: [{ name: 'Eggs', quantity: 4 }],
      steps: [{ timer_seconds: 180 }],
    });
  });

  test('anything against an allergy, diet or dislike is dropped', () => {
    expect(count(raw(extra('Butter')), { allergies: ['Milk'] })).toBe(0);
    expect(count(raw(), { diets: ['Vegan'] })).toBe(0);
    expect(count(raw(extra('Olives')), { dislikes: ['olive'] })).toBe(0);
    // The model's own word is enough, even when no name gives it away.
    expect(count(raw({ contains: ['Sesame'] }), { allergies: ['Sesame'] })).toBe(0);
  });

  test('only the swap goes when only the swap is a problem', () => {
    const [kept] = cleanRecipes([raw(extra('Olive oil', 'Butter, same amount'))], {
      ...limits,
      allergies: ['Milk'],
    });
    expect(kept?.ingredients[1]).toMatchObject({ name: 'Olive oil', swap: null });
  });

  test('broken, slow, hard and repeated ones are dropped', () => {
    expect(count(raw({ cook_minutes: 40 }))).toBe(0);
    expect(count(raw({ cook_minutes: 40 }), { maxMinutes: null })).toBe(1);
    expect(count(raw({ difficulty: 'hard' }), { easyOnly: true })).toBe(0);
    expect(count(raw({ steps: [] }))).toBe(0);
    expect(count(raw({ ingredients: [] }))).toBe(0);
    expect(count(raw({ title: '  ' }))).toBe(0);
    expect(cleanRecipes([raw(), raw()], limits)).toHaveLength(1);
  });
});

describe('asking for recipes', () => {
  const account = {
    profile: { household_size: 3, cooking_experience: 'beginner' },
    preferences: { preferred_cooking_minutes: 30 },
  } as Account;

  test('starts from the preferences', () => {
    expect(startingWishes(account, ['a'])).toMatchObject({
      servings: 3,
      minutes: '30',
      easyOnly: 'yes',
      use: ['a'],
    });
    expect(toRecipeWishes(startingWishes(account, []), TODAY)).toMatchObject({
      meal: null,
      max_minutes: 30,
      leftovers: false,
    });
  });

  test('leftovers need a food', () => {
    const values = {
      ...startingWishes(account, []),
      leftovers: 'yes' as const,
      leftoverAmount: ' half ',
    };
    expect(toRecipeWishes(values, TODAY)).toMatchObject({
      leftovers: false,
      leftover_amount: null,
    });
    expect(toRecipeWishes({ ...values, use: ['a'] }, TODAY)).toMatchObject({
      leftovers: true,
      leftover_amount: 'half',
    });
  });

  test('says what can not be checked', () => {
    expect(describeUnchecked(['Milk', 'Vegan'])).toBeNull();
    expect(describeUnchecked(['Mustard', 'High-protein'])).toMatch(/Mustard.*High-protein/);
  });

  test('errors say what to do', () => {
    expect(recipeErrorMessage(new AiError('no_recipes'))).toMatch(/Try more time/);
    expect(recipeErrorMessage(new Error('secret'))).not.toMatch(/secret/);
  });
});
