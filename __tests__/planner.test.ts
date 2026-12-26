import {
  dayLabel,
  describeShared,
  emptySlots,
  matchWeek,
  rangeLabel,
  weekFrom,
} from '@/features/planner/week';
import { toShopping } from '@/features/recipes/match';
import type { PlannedMeal } from '@/services/planner';
import type { RecipeIngredient } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';
import { addDays } from '@/utils/dates';

import { fillSlots, type Dish } from '../supabase/functions/_shared/fill-slots';

const TODAY = '2026-12-24';

type Need = [name: string, quantity?: number | null, unit?: string | null, essential?: boolean];
const meal = (
  id: string,
  day: number,
  needs: Need[],
  changes: Partial<PlannedMeal> = {},
): PlannedMeal => ({
  id,
  scheduled_date: addDays(TODAY, day),
  meal_type: 'dinner',
  servings: 2,
  cooked_at: null,
  recipe: {
    id: `r-${id}`,
    title: id,
    description: '',
    meals: ['dinner'],
    prep_minutes: 5,
    cook_minutes: 5,
    difficulty: 'easy',
    servings: 2,
    equipment: [],
    source: 'ai',
    is_favorite: false,
    source_url: null,
    created_at: '2026-12-01T00:00:00Z',
    steps: [],
    ingredients: needs.map(
      ([name, quantity = null, unit = null, essential = true]): RecipeIngredient => ({
        id: name,
        ingredient_name: name,
        quantity,
        unit,
        is_essential: essential,
        swap: null,
      }),
    ),
  },
  ...changes,
});
const food = (
  name: string,
  quantity: number | null = null,
  unit: string | null = null,
  days: number | null = null,
): StockItem => ({
  id: name,
  name,
  quantity,
  unit,
  category: 'other',
  storage_location: 'refrigerator',
  expiration_date: days === null ? null : addDays(TODAY, days),
  consumed_at: null,
});
const lacks = (planned: PlannedMeal[], stock: StockItem[]) =>
  matchWeek(planned, stock, TODAY).missing.map((item) => [
    item.ingredient_name,
    item.needed,
    item.unit,
  ]);

describe('sharing the kitchen over a week', () => {
  it('never uses the same food twice', () => {
    const planned = [meal('a', 1, [['Spinach', 150, 'g']]), meal('b', 2, [['Spinach', 100, 'g']])];
    expect(lacks(planned, [food('Baby spinach', 200, 'g')])).toEqual([['Spinach', 50, 'g']]);
    expect(lacks(planned, [food('Baby spinach', 250, 'g')])).toEqual([]);
  });

  it('gives food to the meal that is cooked first, whatever order they come in', () => {
    const planned = [meal('late', 3, [['Rice', 300, 'g']]), meal('early', 0, [['Rice', 300, 'g']])];
    const week = matchWeek(planned, [food('Rice', 300, 'g')], TODAY);
    expect(week.meals.get('early')).toMatchObject({ have: 1, total: 1 });
    expect(week.meals.get('late')).toMatchObject({ have: 0, total: 1 });
  });

  it("doesn't count food whose date passes before the meal", () => {
    const stock = [food('Chicken breast', 500, 'g', 2)];
    expect(lacks([meal('a', 2, [['Chicken breast', 400, 'g']])], stock)).toEqual([]);
    expect(lacks([meal('a', 3, [['Chicken breast', 400, 'g']])], stock)).toEqual([
      ['Chicken breast', 400, 'g'],
    ]);
  });

  it('adds up what several meals lack, across units of one kind', () => {
    const planned = [meal('a', 0, [['Milk', 500, 'ml']]), meal('b', 1, [['Milk', 1, 'l']])];
    expect(lacks(planned, [])).toEqual([['Milk', 1500, 'ml']]);
  });

  it('leaves the amount open when units do not add up', () => {
    const planned = [meal('a', 0, [['Carrots', 200, 'g']]), meal('b', 1, [['Carrots', 2]])];
    expect(lacks(planned, [])).toEqual([['Carrots', null, null]]);
  });

  it('scales with servings and skips the past, staples and optional ingredients', () => {
    const planned = [
      meal('gone', -1, [['Eggs', 4]]),
      meal('a', 0, [['Eggs', 4], ['Salt'], ['Parsley', 1, 'bunch', false]], { servings: 4 }),
    ];
    const week = matchWeek(planned, [], TODAY);
    expect(week.missing.map((item) => [item.ingredient_name, item.needed])).toEqual([['Eggs', 8]]);
    expect(week.meals.has('gone')).toBe(false);
    expect([week.have, week.total]).toEqual([0, 1]);
  });

  it('takes nothing for a meal that is cooked', () => {
    const planned = [
      meal('done', 0, [['Rice', 300, 'g']], { cooked_at: '2026-12-24T18:00:00Z' }),
      meal('next', 1, [['Rice', 300, 'g']]),
    ];
    expect(lacks(planned, [food('Rice', 300, 'g')])).toEqual([]);
  });

  it('trusts food without an amount', () => {
    expect(lacks([meal('a', 0, [['Olive oil', 2, 'tbsp']])], [food('Olive oil')])).toEqual([]);
  });

  it('knows when an ingredient without an amount has run out', () => {
    const planned = [meal('a', 0, [['Basil', 1, 'bunch']]), meal('b', 1, [['Basil']])];
    expect(lacks(planned, [food('Basil', 1, 'bunch')])).toEqual([['Basil', null, null]]);
  });

  it('says which meals use food in time, and which fresh food is shared', () => {
    const planned = [
      meal('a', 1, [
        ['Spinach', 50, 'g'],
        ['Rice', 100, 'g'],
      ]),
      meal('b', 4, [
        ['Spinach', 50, 'g'],
        ['Rice', 100, 'g'],
      ]),
    ];
    const week = matchWeek(planned, [food('Spinach', 200, 'g', 2)], TODAY);
    expect([week.meals.get('a')!.usesSoon, week.meals.get('b')!.usesSoon]).toEqual([true, false]);
    expect(week.shared).toEqual([{ name: 'Spinach', meals: 2 }]);
    expect(describeShared(week.shared)).toBe('Spinach goes into more than one meal');
    expect(describeShared([])).toBeNull();
  });

  it('turns what is missing into one shopping item each', () => {
    const planned = [meal('a', 0, [['Onion', 0.5]]), meal('b', 1, [['Onions', 1]])];
    const { missing } = matchWeek(planned, [], TODAY);
    expect(toShopping(missing, { list: [], purchases: [], stock: [] })).toMatchObject([
      { name: 'Onion', quantity: 2, unit: null },
    ]);
  });
});

describe('days and empty meals', () => {
  it('names days and weeks', () => {
    expect(weekFrom(TODAY)).toHaveLength(7);
    expect([0, 1, 2].map((day) => dayLabel(addDays(TODAY, day), TODAY))).toEqual([
      'Today',
      'Tomorrow',
      'Sat, Dec 26',
    ]);
    expect(rangeLabel(TODAY)).toBe('Dec 24 to 30');
    expect(rangeLabel('2026-12-28')).toBe('Dec 28 to Jan 3');
  });

  it('finds the meals that are still open', () => {
    const planned = [meal('a', 0, [])];
    const days = weekFrom(TODAY).slice(0, 2);
    expect(emptySlots(planned, days, ['dinner', 'breakfast'])).toEqual([
      { date: TODAY, meal: 'breakfast' },
      { date: addDays(TODAY, 1), meal: 'breakfast' },
      { date: addDays(TODAY, 1), meal: 'dinner' },
    ]);
  });
});

describe("the AI's plan", () => {
  const slots = [
    { date: '2026-12-24', meal: 'dinner' },
    { date: '2026-12-25', meal: 'dinner' },
  ];
  const dishes = new Map<string, Dish>([
    ['k1', { recipe_id: 'known' }],
    ['n1', { new: 0 }],
  ]);

  it('fills the slots that were asked for', () => {
    const plan = [
      { slot: 1, dish: 'n1' },
      { slot: 2, dish: 'k1' },
    ];
    expect(fillSlots(plan, slots, dishes)).toEqual([
      { ...slots[0], new: 0 },
      { ...slots[1], recipe_id: 'known' },
    ]);
  });

  it('leaves out invented slots, thrown out dishes and second helpings', () => {
    const plan = [
      { slot: 0, dish: 'k1' },
      { slot: 3, dish: 'k1' },
      { slot: 2, dish: 'dropped' },
      { slot: 1, dish: 'k1' },
      { slot: 1, dish: 'n1' },
    ];
    expect(fillSlots(plan, slots, dishes)).toEqual([{ ...slots[0], recipe_id: 'known' }]);
  });
});
