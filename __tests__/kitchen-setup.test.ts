import {
  groupBySpot,
  isDescribed,
  lacksFor,
  soundsLikeAllergy,
  type KitchenSetup,
} from '@/features/kitchen/setup';
import { matchWeek } from '@/features/planner/week';
import { pickForToday, toCards } from '@/features/recipes/browse';
import { matchRecipe, toShopping } from '@/features/recipes/match';
import type { PlannedMeal } from '@/services/planner';
import type { Recipe, RecipeIngredient } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';

const TODAY = '2026-12-25';
const nobody = { allergies: [], dietary_preferences: [], disliked_ingredients: [] };

const needs = (name: string, quantity: number | null = null, unit: string | null = null) =>
  ({
    id: name,
    ingredient_name: name,
    quantity,
    unit,
    is_essential: true,
    swap: null,
  }) satisfies RecipeIngredient;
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
  source_url: null,
  created_at: '2026-12-24T10:00:00Z',
  steps: [{ text: 'Cook it.', timer_seconds: null }],
  ingredients,
  ...changes,
});
const owned = (name: string, changes: Partial<StockItem> = {}): StockItem => ({
  id: name,
  name,
  quantity: null,
  unit: null,
  category: 'other',
  storage_location: 'pantry',
  expiration_date: null,
  consumed_at: null,
  ...changes,
});

describe('food someone never runs out of', () => {
  const dish = recipe([needs('Eggs', 2), needs('Extra virgin olive oil', 2, 'tbsp')]);
  const match = (stock: StockItem[], always: string[]) =>
    matchRecipe(dish, stock, TODAY, 2, always);

  test('is not something to buy', () => {
    expect(match([owned('Eggs')], []).missing).toHaveLength(1);
    const { missing, total, have } = match([owned('Eggs')], ['Olive oil']);
    expect(toShopping(missing, { list: [], purchases: [], stock: [] })).toEqual([]);
    expect([have, total]).toEqual([1, 1]);
  });

  test('covers what the list says is short, but not food past its date', () => {
    const oil = owned('Olive oil', { quantity: 5, unit: 'ml' });
    expect(match([oil], []).ingredients[1]!.status).toBe('short');
    expect(match([oil], ['olive oil']).ingredients[1]!.status).toBe('staple');
    const old = owned('Olive oil', { expiration_date: '2026-12-01' });
    expect(match([old], ['olive oil']).ingredients[1]!.status).toBe('past');
  });

  test('stands only for itself', () => {
    const milk = recipe([needs('Milk')]);
    expect(matchRecipe(milk, [], TODAY, 2, ['Whole milk']).missing).toEqual([]);
    expect(matchRecipe(milk, [], TODAY, 2, ['Oat milk']).missing).toHaveLength(1);
  });

  test('is never lacking in a week, however often it is used', () => {
    const planned = ['a', 'b'].map(
      (id) =>
        ({
          id,
          scheduled_date: TODAY,
          meal_type: 'dinner',
          servings: 2,
          cooked_at: null,
          recipe: { ...recipe([needs('Rice', 300, 'g')]), id },
        }) as PlannedMeal,
    );
    const rice = [owned('Rice', { quantity: 300, unit: 'g' })];
    expect(matchWeek(planned, rice, TODAY).missing).toHaveLength(1);
    const week = matchWeek(planned, rice, TODAY, ['Rice']);
    expect(week.missing).toEqual([]);
    expect([...week.meals.values()].every((meal) => meal.have === meal.total)).toBe(true);
  });
});

describe('appliances', () => {
  const lacks = (equipment: string[], home = ['Stovetop']) => lacksFor({ equipment }, home);

  test('are only missing once someone said what they have', () => {
    expect(lacks(['Blender', 'Oven'], [])).toEqual([]);
    expect(lacks(['Blender', 'Oven'])).toEqual(['Oven', 'Blender']);
    expect(lacks(['Blender'], ['Blender'])).toEqual([]);
  });

  test('are not confused with things of a similar name', () => {
    expect(
      lacks(['Dutch oven', 'Oven mitts', 'Oven-safe pan', 'Microwave-safe bowl', 'Grill pan']),
    ).toEqual([]);
    expect(lacks(['Immersion blender', 'Crock-Pot', 'Instant Pot'])).toEqual([
      'Slow cooker',
      'Pressure cooker',
      'Blender',
    ]);
    expect(lacks(['Toaster oven'])).toEqual(['Toaster']);
  });

  test('decide what is offered for today', () => {
    const soup = recipe([needs('Eggs')], { equipment: ['Blender'] });
    const pick = (kitchen_equipment: string[]) =>
      pickForToday(
        toCards([soup], [owned('Eggs')], nobody, TODAY, { always_home: [], kitchen_equipment }),
        nobody,
        1,
      );
    expect(pick([])).toHaveLength(1);
    expect(pick(['Blender'])).toHaveLength(1);
    expect(pick(['Oven'])).toHaveLength(0);
  });
});

test('places come in the order someone named them, and removed ones keep their food', () => {
  const items = ['Old cellar', 'Spice rack', null, 'Top shelf', 'Spice rack'].map((spot, id) => ({
    id,
    spot,
  }));
  expect(
    groupBySpot(items, ['Top shelf', 'Spice rack']).map(({ spot, items: here }) => [
      spot,
      here.length,
    ]),
  ).toEqual([
    [null, 1],
    ['Top shelf', 1],
    ['Spice rack', 2],
    ['Old cellar', 1],
  ]);
});

test('an allergy in a note is noticed', () => {
  expect(soundsLikeAllergy('My son is allergic to peanuts')).toBe(true);
  expect(soundsLikeAllergy('Mom has coeliac disease')).toBe(true);
  expect(soundsLikeAllergy('The kids hate olives')).toBe(false);
});

test('a kitchen is described once anything is filled in', () => {
  const empty: KitchenSetup = {
    kitchen_equipment: [],
    always_home: [],
    refrigerator_spots: [],
    freezer_spots: [],
    pantry_spots: [],
    kitchen_notes: '',
  };
  expect(isDescribed(empty)).toBe(false);
  expect(isDescribed({ ...empty, freezer_spots: ['Garage'] })).toBe(true);
  expect(isDescribed({ ...empty, kitchen_notes: 'Small.' })).toBe(true);
});
