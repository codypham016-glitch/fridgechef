import { ingredientsByStep, usedFood } from '@/features/cooking/food';
import {
  addMinute,
  formatClock,
  goToStep,
  newSession,
  nextRing,
  pauseTimer,
  readSession,
  resumeTimer,
  ringTimers,
  startTimer,
  timeLeft,
  toggleTicked,
} from '@/features/cooking/session';
import type { MatchedIngredient } from '@/features/recipes/match';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';

import { cleanHelp, type Swap } from '../supabase/functions/_shared/clean-help';

const TODAY = '2026-12-24';
const NOW = 1_000_000;

const recipe: Recipe = {
  id: 'r',
  title: 'Soup',
  description: '',
  meals: ['dinner'],
  prep_minutes: 5,
  cook_minutes: 10,
  difficulty: 'easy',
  servings: 2,
  equipment: [],
  source: 'ai',
  is_favorite: false,
  source_url: null,
  created_at: '2026-12-01T00:00:00Z',
  steps: [
    { text: 'Chop.', timer_seconds: null },
    { text: 'Simmer.', timer_seconds: 300 },
    { text: 'Rest.', timer_seconds: 60 },
  ],
  ingredients: [],
};
const session = newSession({
  id: '40000000-0000-4000-8000-000000000001',
  recipe,
  servings: 2,
  mealId: null,
  now: NOW,
});

describe('a cooking session', () => {
  it('moves through the steps and stops after the last one', () => {
    expect(goToStep(session, 1).step).toBe(1);
    expect(goToStep(session, -1).step).toBe(0);
    expect(goToStep(session, 9).step).toBe(3);
  });

  it('crosses ingredients off and back on', () => {
    const ticked = toggleTicked(session, 'a');
    expect(ticked.ticked).toEqual(['a']);
    expect(toggleTicked(ticked, 'a').ticked).toEqual([]);
  });

  it('comes back after a restart, but not the next day or when it is broken', () => {
    const text = JSON.stringify(goToStep(session, 2));
    expect(readSession(text, NOW + 60_000)?.step).toBe(2);
    expect(readSession(text, NOW + 90_000_000)).toBeNull();
    expect(readSession('{"step":1}', NOW)).toBeNull();
    expect(readSession('oops', NOW)).toBeNull();
    expect(readSession(null, NOW)).toBeNull();
  });
});

describe('timers', () => {
  const running = startTimer(session, 1, NOW);

  it('run side by side, one per step', () => {
    const both = startTimer(running, 2, NOW);
    expect(both.timers.map((timer) => timer.step)).toEqual([1, 2]);
    expect(nextRing(both)).toBe(NOW + 60_000);
    expect(startTimer(running, 1, NOW + 5000).timers).toHaveLength(1);
    expect(startTimer(session, 0, NOW).timers).toEqual([]);
  });

  it('keep the time that is left while paused', () => {
    const paused = pauseTimer(running, 1, NOW + 100_000);
    expect(nextRing(paused)).toBeNull();
    expect(timeLeft(paused.timers[0]!, NOW + 900_000)).toBe(200_000);
    expect(nextRing(resumeTimer(paused, 1, NOW + 900_000))).toBe(NOW + 1_100_000);
  });

  it('ring once the time is up, also when the app was closed', () => {
    expect(ringTimers(running, NOW + 299_999).timers[0]!.ringing).toBe(false);
    const rung = ringTimers(running, NOW + 999_999);
    expect(rung.timers[0]!.ringing).toBe(true);
    expect(nextRing(rung)).toBeNull();
    const longer = addMinute(rung, 1, NOW + 999_999);
    expect(longer.timers[0]).toMatchObject({ ringing: false, endsAt: NOW + 1_059_999 });
  });

  it('show minutes and seconds', () => {
    expect([0, 500, 65_000, 3_720_000].map(formatClock)).toEqual([
      '0:00',
      '0:01',
      '1:05',
      '1:02:00',
    ]);
  });
});

const needs = (
  name: string,
  needed: number | null = null,
  unit: string | null = null,
  essential = true,
): MatchedIngredient => ({
  id: name,
  ingredient_name: name,
  quantity: needed,
  unit,
  is_essential: essential,
  swap: null,
  status: 'have',
  needed,
  atHome: null,
  daysLeft: null,
});

describe('ingredients of a step', () => {
  const named = (steps: string[], names: string[]) =>
    ingredientsByStep(
      steps.map((text) => ({ text })),
      names.map((name) => needs(name)),
    ).map((items) => items.map((item) => item.ingredient_name + (item.shared ? '*' : '')));

  it('finds them by the words people use', () => {
    expect(
      named(
        ['Fry the chicken in the olive oil.', 'Add spinach and eggs.', 'Serve.'],
        ['Chicken breast', 'Olive oil', 'Baby spinach', 'Eggs'],
      ),
    ).toEqual([['Chicken breast', 'Olive oil'], ['Baby spinach', 'Eggs'], []]);
  });

  it('says when an amount is for more than one step', () => {
    expect(named(['Chop the garlic.', 'Fry the garlic.'], ['Garlic'])).toEqual([
      ['Garlic*'],
      ['Garlic*'],
    ]);
  });

  it("doesn't mix up foods that share a word", () => {
    expect(named(['Stir in the sour cream.'], ['Sour cream', 'Heavy cream'])).toEqual([
      ['Sour cream'],
    ]);
    expect(named(['Cook the rice.'], ['Rice', 'Rice vinegar'])).toEqual([['Rice']]);
    expect(named(['Pour over the tomato sauce.'], ['Soy sauce', 'Tomatoes'])).toEqual([
      ['Tomatoes'],
    ]);
  });
});

describe('what is left after cooking', () => {
  const food = (
    id: string,
    name: string,
    quantity: number | null,
    unit: string | null = null,
    expires: string | null = null,
  ): StockItem => ({
    id,
    name,
    quantity,
    unit,
    category: 'other',
    storage_location: 'pantry',
    expiration_date: expires,
    consumed_at: null,
  });
  const left = (ingredients: MatchedIngredient[], stock: StockItem[]) =>
    usedFood(ingredients, stock, TODAY).map((item) => [item.id, item.left]);

  it('works out the rest, in the unit of the kitchen', () => {
    expect(left([needs('Rice', 250, 'g')], [food('a', 'Jasmine rice', 2, 'kg')])).toEqual([
      ['a', 1.75],
    ]);
    expect(left([needs('Eggs', 6)], [food('a', 'Eggs', 6)])).toEqual([['a', null]]);
  });

  it('takes from what goes off first, and leaves the rest alone', () => {
    const stock = [
      food('late', 'Milk', 1, 'l', '2026-12-30'),
      food('soon', 'Milk', 200, 'ml', '2026-12-25'),
      food('past', 'Milk', 1, 'l', '2026-12-20'),
    ];
    expect(left([needs('Milk', 500, 'ml')], stock)).toEqual([
      ['soon', null],
      ['late', 0.7],
    ]);
    expect(left([needs('Milk', 100, 'ml')], stock)).toEqual([['soon', 100]]);
  });

  it("doesn't guess when amounts are unknown, can't be compared or were optional", () => {
    const stock = [food('a', 'Olive oil', null), food('b', 'Carrots', 1, 'bag')];
    expect(left([needs('Olive oil', 1, 'tbsp'), needs('Carrots', 2)], stock)).toEqual([
      ['a', undefined],
      ['b', undefined],
    ]);
    expect(left([needs('Cheddar', 50, 'g', false)], [food('a', 'Cheddar', 300, 'g')])).toEqual([
      ['a', undefined],
    ]);
    expect(left([needs('Salt')], [food('a', 'Salt', 1, 'box')])).toEqual([]);
  });
});

describe("the AI's help", () => {
  const swap = (use: string, amount = '100 g'): Swap => ({
    instead_of: 'Cream',
    use,
    amount,
    difference: 'Lighter.',
    fit: 'good',
  });
  const limits = { restricted: ['Milk'], dislikes: ['mushrooms'] };

  it('drops swaps that break a limit', () => {
    const help = cleanHelp(
      { answer: 'Try these.', swaps: [swap('Greek yogurt'), swap('Oat cream'), swap('Mushrooms')] },
      limits,
    );
    expect(help).toMatchObject({ dropped: false, mentions: [] });
    expect(help!.swaps.map((item) => item.use)).toEqual(['Oat cream']);
  });

  it('puts swaps that work well first', () => {
    const help = cleanHelp(
      {
        answer: 'Try these.',
        swaps: [{ ...swap('Water'), fit: 'not_recommended' }, swap('Oat cream')],
      },
      limits,
    );
    expect(help!.swaps.map((item) => item.use)).toEqual(['Oat cream', 'Water']);
  });

  it('says so when none is left, and warns about foods in the text', () => {
    expect(
      cleanHelp({ answer: 'Use butter instead.', swaps: [swap('Butter')] }, limits),
    ).toMatchObject({ dropped: true, swaps: [], mentions: [{ restriction: 'Milk' }] });
  });

  it('needs an answer', () => {
    expect(cleanHelp({ answer: '  ', swaps: [] }, limits)).toBeNull();
  });
});
