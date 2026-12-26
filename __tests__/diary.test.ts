import {
  dailySchema,
  describeAgainst,
  describeCalories,
  eatenOfFood,
  eatenOfOwn,
  eatenOfProduct,
  eatenOfRecipe,
  mealAt,
  mealForRecipe,
  ownEntrySchema,
  searchFoods,
  totalOf,
  unitsFor,
  weekUpTo,
} from '@/features/diary/diary';
import { cookbookFor } from '@/features/recipes/cookbook';
import type { LogEntry } from '@/services/food-log';
import { parseNutrition } from '@/services/open-food-facts';

const entry = (changes: Partial<LogEntry> = {}): LogEntry => ({
  id: 'e',
  eaten_on: '2026-12-26',
  meal: 'lunch',
  title: 'Soup',
  portion: '1 serving',
  source: 'recipe',
  calories: 300,
  protein: 20,
  carbs: 30,
  fat: 10,
  is_partial: false,
  created_at: '2026-12-26T12:00:00Z',
  ...changes,
});

describe('what a day adds up to', () => {
  it('sums the numbers', () => {
    expect(totalOf([entry(), entry({ calories: 150, protein: 5.4, carbs: 0, fat: 1 })])).toEqual({
      calories: 450,
      protein: 25,
      carbs: 30,
      fat: 11,
      atLeast: false,
      entries: 2,
    });
  });

  it('says "or more" when something in it is not known', () => {
    expect(totalOf([entry(), entry({ calories: null })])).toMatchObject({
      calories: 300,
      atLeast: true,
    });
    expect(totalOf([entry({ is_partial: true })]).atLeast).toBe(true);
  });

  it('compares it with a number someone chose, without a judgment', () => {
    const total = totalOf([entry({ calories: 1500 })]);
    expect(describeAgainst(total, 2000)).toBe('500 to go to your 2,000');
    expect(describeAgainst(total, 1500)).toBe('Right at your 1,500');
    expect(describeAgainst(total, 1200)).toBe('300 past your 1,200');
  });

  it('counts back seven days', () => {
    const week = weekUpTo('2027-01-02');
    expect(week).toHaveLength(7);
    expect([week[0], week[6]]).toEqual(['2026-12-27', '2027-01-02']);
  });
});

describe('what was in it', () => {
  it('doubles for two servings of a recipe', () => {
    const recipe = cookbookFor('someone').find(({ title }) => title === 'Grilled cheese')!;
    const [one, two] = [eatenOfRecipe(recipe, 1), eatenOfRecipe(recipe, 2)];
    expect(one.calories).toBeGreaterThan(200);
    expect(Math.abs(two.calories! - one.calories! * 2)).toBeLessThanOrEqual(1);
  });

  it('works out a food by weight, close to the USDA label', () => {
    const { calories } = eatenOfFood('Banana', 100, 'g');
    expect(calories).toBeGreaterThan(85);
    expect(calories).toBeLessThan(115);
  });

  it('never makes up a number for a food it does not know', () => {
    expect(eatenOfFood('Moon dust', 100, 'g').calories).toBeNull();
    expect(unitsFor('Moon dust')).toEqual([]);
    expect(describeCalories(eatenOfFood('Moon dust', 1, 'g'))).toBe('Calories not known');
  });

  it('goes by the label of a product, for the amount eaten', () => {
    const product = parseNutrition({
      product: {
        product_name: 'Oat bar',
        serving_quantity: '40',
        nutriments: { 'energy-kcal_100g': 400, proteins_100g: 10, fat_100g: '15' },
      },
    })!;
    expect(product.serving).toBe(40);
    expect(eatenOfProduct(product, 40)).toEqual({
      calories: 160,
      protein: 4,
      carbs: null,
      fat: 6,
      is_partial: false,
    });
  });

  it('does not use a label without calories', () => {
    expect(parseNutrition({ product: { product_name: 'Tea', nutriments: {} } })).toBeNull();
    expect(parseNutrition({ product: null })).toBeNull();
  });

  it('takes what someone typed, and works out calories only from all three', () => {
    const typed = { title: 'Cake', calories: '', protein: '4', carbs: '40', fat: '10' };
    expect(eatenOfOwn(typed).calories).toBe(266);
    expect(eatenOfOwn({ ...typed, fat: '' }).calories).toBeNull();
    expect(eatenOfOwn({ ...typed, calories: '300' }).calories).toBe(300);
    expect(ownEntrySchema.safeParse({ ...typed, calories: 'lots' }).success).toBe(false);
  });
});

it('finds foods by the start of their name first', () => {
  expect(searchFoods('egg')[0]!.toLowerCase()).toMatch(/^egg/);
  expect(searchFoods('bananas').length).toBeGreaterThan(0);
  expect(searchFoods('b')).toEqual([]);
});

it('guesses the meal from the time and the recipe', () => {
  expect([mealAt(8), mealAt(12), mealAt(19), mealAt(23)]).toEqual([
    'breakfast',
    'lunch',
    'dinner',
    'snack',
  ]);
  expect(mealForRecipe(['dessert'], 12)).toBe('snack');
  expect(mealForRecipe(['breakfast'], 19)).toBe('breakfast');
  expect(mealForRecipe(['lunch', 'dinner'], 19)).toBe('dinner');
});

it('takes a daily number within reason, or none', () => {
  const ok = (daily: string) => dailySchema.safeParse({ daily }).success;
  expect(['', '2000', '1000', '9000'].every(ok)).toBe(true);
  expect(['500', '20000', 'a lot', '-2000'].some(ok)).toBe(false);
});
