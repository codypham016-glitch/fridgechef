import { findFood, gramsOf } from '@/features/nutrition/foods';
import { fitsGoal } from '@/features/nutrition/goals';
import { reasonsFor } from '@/features/nutrition/reasons';
import { formatTotal, groupOf, recipeNutrition } from '@/features/nutrition/recipe';
import { weekNutrition } from '@/features/nutrition/week';
import { matchRecipe } from '@/features/recipes/match';
import type { PlannedMeal } from '@/services/planner';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';

const TODAY = '2026-12-24';
type Need = [name: string, quantity?: number | null, unit?: string | null];

const recipe = (needs: Need[], changes: Partial<Recipe> = {}): Recipe => ({
  id: needs.map(([name]) => name).join(),
  title: 'Dinner',
  description: '',
  meals: ['dinner'],
  prep_minutes: 10,
  cook_minutes: 10,
  difficulty: 'easy',
  servings: 2,
  equipment: [],
  source: 'ai',
  is_favorite: false,
  source_url: null,
  created_at: '2026-12-01T00:00:00Z',
  steps: [],
  ingredients: needs.map(([name, quantity = null, unit = null]) => ({
    id: name,
    ingredient_name: name,
    quantity,
    unit,
    is_essential: true,
    swap: null,
  })),
  ...changes,
});
const planned = (...recipes: Recipe[]): PlannedMeal[] =>
  recipes.map((one, index) => ({
    id: String(index),
    scheduled_date: TODAY,
    meal_type: 'dinner',
    servings: 2,
    cooked_at: null,
    recipe: one,
  }));
const food = (name: string, expiration_date: string | null = null): StockItem => ({
  id: name,
  name,
  quantity: null,
  unit: null,
  category: 'other',
  storage_location: 'pantry',
  expiration_date,
  consumed_at: null,
});
const limits = {
  allergies: [],
  dietary_preferences: [],
  disliked_ingredients: [],
  food_goals: [],
};

describe('finding a food', () => {
  it('knows other names for the same food', () => {
    expect(findFood('Baby spinach')).toBe(findFood('spinach'));
    expect(findFood('Tomatoes, chopped')).toBe(findFood('tomato'));
    expect(findFood('Free-range eggs')).toBe(findFood('egg'));
    expect(findFood('Chickpeas', 'can')).toBe(findFood('canned chickpeas'));
  });

  it.each(['Cooked rice', 'Leftover chicken', 'Low-sodium soy sauce', 'Oat milk', 'Kohlrabi'])(
    'has no value for %s instead of one for something similar',
    (name) => expect(findFood(name)).toBeNull(),
  );

  it('tells salted from unsalted butter', () => {
    expect(findFood('Butter')!.per100.sodium).toBeGreaterThan(500);
    expect(findFood('Unsalted butter')!.per100.sodium).toBeLessThan(20);
  });

  it('weighs only what was measured', () => {
    const egg = findFood('Eggs')!;
    expect(gramsOf(200, 'g', egg)).toBe(200);
    expect(gramsOf(2, null, egg)).toBe(100);
    expect(gramsOf(1, 'package', egg)).toBeNull();
    expect(gramsOf(1, 'cup', findFood('Chicken breast')!)).toBeNull();
  });
});

describe('one serving', () => {
  it('adds up the ingredients', () => {
    const { perServing, unknown } = recipeNutrition(recipe([['Chicken breast', 400, 'g']]));
    const { protein } = findFood('Chicken breast')!.per100;
    expect(perServing!.protein).toEqual({ amount: protein! * 2, atLeast: false });
    expect(unknown).toEqual([]);
  });

  it('names what it cannot count, and says "at least"', () => {
    const { perServing, unknown } = recipeNutrition(
      recipe([
        ['Pasta', 200, 'g'],
        ['Tomatoes', 2],
        ['Peas', 100, 'g'],
        ['Kohlrabi', 1],
      ]),
    );
    expect(unknown).toEqual(['Kohlrabi']);
    expect(formatTotal('protein', perServing!.protein)).toMatch(/^at least \d+ g$/);
  });

  it('gives no total when too much is unknown', () => {
    expect(
      recipeNutrition(
        recipe([
          ['Pasta', 200, 'g'],
          ['Kohlrabi', 1],
        ]),
      ).perServing,
    ).toBeNull();
    expect(recipeNutrition(recipe([['Pasta']])).perServing).toBeNull();
    expect(recipeNutrition(recipe([])).perServing).toBeNull();
  });

  it('leaves out salt to taste, but counts salt with an amount', () => {
    const plain = recipeNutrition(recipe([['Eggs', 4], ['Salt']]));
    expect(plain.unknown).toEqual([]);
    const salted = recipeNutrition(
      recipe([
        ['Eggs', 4],
        ['Salt', 1, 'tsp'],
      ]),
    );
    expect(salted.perServing!.sodium.amount - plain.perServing!.sodium.amount).toBeGreaterThan(900);
  });

  it('writes amounts no more exactly than they are', () => {
    expect(formatTotal('sodium', { amount: 413, atLeast: false })).toBe('410 mg');
    expect(formatTotal('fiber', { amount: 0.3, atLeast: false })).toBe('under 1 g');
    expect(formatTotal('fiber', { amount: 0.3, atLeast: true })).toBe('at least 0 g');
  });
});

it.each([
  ['Carrots', 'plants'],
  ['Green beans', 'plants'],
  ['Black beans', 'beans'],
  ['Peanut butter', 'beans'],
  ['Salmon', 'fish'],
  ['Canned tuna', 'fish'],
  ['Chicken breast', 'meat'],
  ['Rice', 'grains'],
  ['Eggs', 'dairy'],
  ['Garlic', null],
  ['Chicken broth', null],
  ['Vanilla bean', null],
  ['Coconut milk', null],
])('puts %s in the group %s', (name, group) => expect(groupOf(name)).toBe(group));

describe('food goals', () => {
  const chili = recipe([
    ['Canned kidney beans', 1, 'can'],
    ['Tomatoes', 3],
    ['Rice', 150, 'g'],
  ]);

  it('gives the numbers behind a match', () => {
    expect(fitsGoal('more_fiber', chili)).toMatch(/^\d+ g of fiber a serving$/);
    expect(fitsGoal('balanced', chili)).not.toBeNull();
    expect(fitsGoal('plant_forward', chili)).toBe('no meat or fish');
    expect(fitsGoal('more_fiber', recipe([['Eggs', 4]]))).toBeNull();
  });

  it('sees meat and fish in sauces and broth', () => {
    for (const hidden of ['Chicken broth', 'Fish sauce', 'Bacon'])
      expect(fitsGoal('plant_forward', recipe([['Carrots', 3], [hidden]]))).toBeNull();
  });

  it('never calls something low when part of it is unknown', () => {
    const known: Need[] = [
      ['Carrots', 3],
      ['Rice', 150, 'g'],
      ['Spinach', 100, 'g'],
    ];
    expect(fitsGoal('heart_conscious', recipe(known))).toMatch(/before salt you add$/);
    expect(fitsGoal('heart_conscious', recipe([...known, ['Kohlrabi', 1]]))).toBeNull();
    expect(fitsGoal('heart_conscious', recipe([...known, ['Soy sauce', 4, 'tbsp']]))).toBeNull();
  });

  it('explains a recipe with facts only', () => {
    const stock = [food('Tomatoes', '2026-12-25')];
    const reasons = reasonsFor(chili, matchRecipe(chili, stock, TODAY), {
      food_goals: ['more_fiber', 'active'],
      preferred_cooking_minutes: 30,
    });
    expect(reasons[0]).toBe('You have 1 of 3.');
    expect(reasons[1]).toBe("Uses food that's due soon: Tomatoes.");
    expect(reasons[2]).toMatch(/^Takes 20 min/);
    expect(reasons[3]).toMatch(/^More fiber: /);
  });
});

describe('a week', () => {
  const chicken = recipe([
    ['Chicken breast', 400, 'g'],
    ['Rice', 150, 'g'],
  ]);
  const salad = recipe([
    ['Lettuce', 100, 'g'],
    ['Tomatoes', 2],
  ]);

  it('counts groups and foods, and follows a replaced meal', () => {
    const before = weekNutrition(planned(chicken, chicken), [], limits);
    const after = weekNutrition(planned(chicken, salad), [], limits);
    const plants = (week: typeof before) =>
      week.groups.find((one) => one.value === 'plants')!.meals;
    expect([plants(before), plants(after)]).toEqual([0, 1]);
    expect([before.variety, after.variety]).toEqual([2, 4]);
    expect(after.average!.protein.amount).toBeLessThan(before.average!.protein.amount);
  });

  it('leaves out meals it cannot count', () => {
    const week = weekNutrition(planned(chicken, recipe([['Kohlrabi', 1]])), [], limits);
    expect([week.meals, week.counted]).toEqual([2, 1]);
    expect(weekNutrition([], [], limits).average).toBeNull();
  });

  it('suggests food at home first, and nothing for one or two meals', () => {
    const week = weekNutrition(planned(chicken, chicken, chicken), [food('Broccoli')], limits);
    expect(week.ideas[0]).toMatchObject({ group: 'plants', food: 'Broccoli', atHome: true });
    expect(weekNutrition(planned(chicken), [], limits).ideas).toEqual([]);
  });

  it('does not suggest fish to someone who wants plant-forward meals', () => {
    const groups = (food_goals: 'plant_forward'[]) =>
      weekNutrition(planned(salad, salad, salad), [food('Rice')], {
        ...limits,
        disliked_ingredients: ['oats', 'rice', 'quinoa'],
        food_goals,
      }).ideas.map((idea) => idea.group);
    expect(groups([])).toEqual(['beans', 'fish']);
    expect(groups(['plant_forward'])).toEqual(['beans']);
  });

  it('never suggests against an allergy, a diet or a dislike', () => {
    const meals = planned(salad, salad, salad);
    const strict = {
      ...limits,
      allergies: ['Soy', 'Fish', 'Shellfish'],
      dietary_preferences: ['Vegan'],
      disliked_ingredients: ['lentils', 'oats'],
    };
    const foods = (week: ReturnType<typeof weekNutrition>) => week.ideas.map((idea) => idea.food);
    expect(foods(weekNutrition(meals, [], strict))).toEqual(['Brown rice', 'Chickpeas']);
    expect(foods(weekNutrition(meals, [food('Lentils')], strict))).not.toContain('Lentils');
  });
});
