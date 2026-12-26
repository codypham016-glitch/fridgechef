import rows from '@/assets/data/dishes.json';
import {
  describeWeightChange,
  formatWater,
  measurementsSchema,
  readMeasurements,
  readWaterGoal,
  waterGoalIn,
  weightIn,
} from '@/features/diary/body';
import {
  describeAmount,
  eatenOfDish,
  findDescribed,
  findDish,
  portionsOf,
  readDishes,
  searchDishes,
  usualPortion,
} from '@/features/diary/dishes';
import { readWords } from '@/features/diary/meal-words';
import {
  eatenOfDraft,
  fromSeen,
  fromWords,
  toChange,
  toEntries,
  totalOfDrafts,
} from '@/features/diary/reading';
import type { SeenFood } from '@/services/meal-reader';
import { cleanLabel, cleanMeal } from '@/supabase/functions/_shared/meal-answer';

const table = readDishes(rows as unknown as Parameters<typeof readDishes>[0]);
let next = 0;
const newId = () => `id-${(next += 1)}`;
const calories = (text: string) =>
  fromWords(readWords(table, text), newId).map((draft) => eatenOfDraft(draft).calories);

describe('the table of foods', () => {
  it('has thousands of foods, each with sensible numbers', () => {
    expect(table.length).toBeGreaterThan(5000);
    for (const { dish } of table) {
      expect(dish.per100.calories).toBeGreaterThanOrEqual(0);
      expect(dish.per100.calories).toBeLessThanOrEqual(910);
      expect(dish.portions.every(({ grams }) => grams > 0)).toBe(true);
    }
  });

  it.each([
    ['banana', /^Banana, raw/],
    ['coke', /^Soft drink, cola/],
    ['egg', /^Egg, whole/],
    ['cookies', /^Cookie/],
  ])('finds the plain food first for "%s"', (said, name) => {
    expect(searchDishes(table, said)[0]!.name).toMatch(name);
  });

  it('finds nothing for a word that is no food, or a single letter', () => {
    expect(searchDishes(table, 'moon dust')).toEqual([]);
    expect(searchDishes(table, 'b')).toEqual([]);
  });

  it('works out a weight', () => {
    const banana = findDish(table, 'banana')!;
    const { calories: hundred } = eatenOfDish(banana, 100);
    expect(hundred).toBeGreaterThan(80);
    expect(hundred).toBeLessThan(115);
    expect(portionsOf(banana).map(({ label }) => label)).toEqual(
      expect.arrayContaining(['grams', 'ounces']),
    );
  });

  it('starts at an amount people eat', () => {
    for (const name of ['banana', 'pizza', 'white rice', 'potato chips']) {
      const { portion, count } = usualPortion(findDish(table, name)!);
      expect(portion.grams * count).toBeGreaterThan(15);
      expect(portion.grams * count).toBeLessThan(500);
    }
  });

  it('says amounts the way people do', () => {
    expect(describeAmount(2, { label: '1 slice', grams: 30 })).toBe('2 slices');
    expect(describeAmount(0.5, { label: '1 cup', grams: 200 })).toBe('Half cup');
    expect(describeAmount(150, { label: 'grams', grams: 1 })).toBe('150 g');
  });
});

describe('a meal in words', () => {
  it('reads foods and amounts apart', () => {
    const foods = readWords(table, 'I had 2 eggs and a slice of toast for breakfast');
    expect(foods).toHaveLength(2);
    expect(foods.map(({ said }) => said)).toEqual([true, true]);
    const [eggs, toast] = calories('2 eggs and a slice of toast');
    expect(eggs).toBeGreaterThan(130);
    expect(eggs).toBeLessThan(220);
    expect(toast).toBeGreaterThan(50);
    expect(toast).toBeLessThan(130);
  });

  it('keeps a dish of two foods as one', () => {
    expect(readWords(table, 'mac and cheese')).toHaveLength(1);
  });

  it('takes weights as they are', () => {
    const [food] = readWords(table, '200 g white rice');
    expect(food!.amount!.portion.grams * food!.amount!.count).toBe(200);
  });

  it('marks an amount nobody gave as an estimate, and has no numbers for what it does not know', () => {
    const drafts = fromWords(readWords(table, 'rice, moon dust'), newId);
    expect(drafts.map(({ estimate }) => estimate)).toEqual([true, true]);
    expect(eatenOfDraft(drafts[1]!).calories).toBeNull();
    expect(totalOfDrafts(drafts).is_partial).toBe(true);
  });
});

describe('a meal the AI read', () => {
  const seen = (name: string, grams: number, changes: Partial<SeenFood> = {}): SeenFood => ({
    name,
    usda_names: [name],
    amount: '1 cup',
    grams,
    certain: true,
    ...changes,
  });

  it('takes calories from the table and leaves a guess unticked', () => {
    const [rice, butter] = fromSeen(
      table,
      [
        seen('White rice', 160, { usda_names: ['Rice, white, cooked'] }),
        seen('Butter', 5, { certain: false }),
      ],
      newId,
    );
    expect(eatenOfDraft(rice!).calories).toBe(eatenOfDish(rice!.dish!, 160).calories);
    expect([rice!.keep, butter!.keep]).toEqual([true, false]);
    const entries = toEntries([rice!, butter!], { date: '2026-12-26', meal: 'lunch' });
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ title: 'White rice', is_estimate: true, source: 'food' });
  });

  it('keeps what was corrected by hand when something else is changed with words', () => {
    const before = fromSeen(table, [seen('White rice', 160), seen('Apple', 180)], newId);
    before[0] = { ...before[0]!, dish: findDish(table, 'brown rice') };
    const after = fromSeen(table, [seen('White rice', 160)], newId, before);
    expect(after).toEqual([before[0]]);
    expect(toChange(before)[0]).toMatchObject({ name: 'White rice', grams: 160 });
  });

  it('finds no food for a name that only shares a word', () => {
    expect(findDescribed(table, ['Moon dust soup powder'])).toBeNull();
  });

  it('drops impossible foods and labels without calories on the server', () => {
    expect(cleanMeal([seen('Rice', 0), seen(' ', 100), seen('Rice', 9000)])).toEqual([]);
    const label = {
      name: ' Bar ',
      serving: '',
      calories: 160,
      protein: -1,
      carbs: 20.04,
      fat: null,
    };
    expect(cleanLabel(label)).toEqual({
      name: 'Bar',
      serving: null,
      calories: 160,
      protein: null,
      carbs: 20,
      fat: null,
    });
    expect(cleanLabel({ ...label, calories: null })).toBeNull();
  });
});

describe('water and weight', () => {
  it('shows both kinds of units', () => {
    expect([
      formatWater(474, 'us'),
      formatWater(500, 'metric'),
      formatWater(1250, 'metric'),
    ]).toEqual(['16 oz', '500 ml', '1.25 l']);
  });

  it('gives back the number someone typed', () => {
    const kept = readMeasurements({ weight: '150.5', waist: '32' }, 'us');
    expect(weightIn(kept.weight_kg!, 'us')).toBe(150.5);
    expect(waterGoalIn(readWaterGoal('64', 'us')!, 'us')).toBe(64);
    expect(readMeasurements({ weight: '', waist: '' }, 'us')).toEqual({
      weight_kg: null,
      waist_cm: null,
    });
  });

  it('refuses a weight nobody has', () => {
    const ok = (weight: string) =>
      measurementsSchema('metric').safeParse({ weight, waist: '' }).success;
    expect([ok('70'), ok(''), ok('7'), ok('heavy')]).toEqual([true, true, false, false]);
  });

  it('says what changed without judging it', () => {
    const days = [
      { day: '2026-12-01', kg: 70 },
      { day: '2026-12-20', kg: 69 },
    ];
    expect(describeWeightChange(days, 'metric')).toBe('1 kg less than on Dec 1');
    expect(describeWeightChange(days.slice(0, 1), 'metric')).toBeNull();
  });
});
