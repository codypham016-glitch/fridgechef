import { cookbook } from '@/constants/cookbook';
import { isLeftovers, leftoverFields } from '@/features/cooking/leftovers';
import { toCheck } from '@/features/inventory/check';
import { findDrawing } from '@/features/inventory/food-picture';
import { toCards } from '@/features/recipes/browse';
import { cookbookFor } from '@/features/recipes/cookbook';
import { matchKey, matchKeys } from '@/features/recipes/match';
import { usualsFrom } from '@/features/recipes/usuals';
import { canFreeze, choicesFor, mealNow, reasonsFor } from '@/features/today/today';
import type { StockItem } from '@/services/shopping';

const TODAY = '2026-12-26';
const nobody = { allergies: [], dietary_preferences: [], disliked_ingredients: [] };
const food = (name: string, changes: Partial<StockItem> = {}) =>
  ({
    id: name,
    name,
    quantity: null,
    unit: null,
    expiration_date: null,
    consumed_at: null,
    category: 'other',
    storage_location: 'refrigerator',
    ...changes,
  }) as StockItem;

const stock = [
  food('Bread'),
  food('Cheddar'),
  food('Butter'),
  food('Eggs'),
  food('Spinach', { expiration_date: '2026-12-27' }),
];
const cards = toCards(cookbookFor('someone'), stock, nobody, TODAY);
const cardOf = (title: string) => cards.find(({ recipe }) => recipe.title === title)!;

describe('the next meal', () => {
  it('goes by the clock, and calls the middle of the night dinner', () => {
    expect([3, 4, 9, 10, 14, 15, 23].map(mealNow)).toEqual([
      'dinner',
      'breakfast',
      'breakfast',
      'lunch',
      'lunch',
      'dinner',
      'dinner',
    ]);
  });

  it('offers what is planned first, then what suits the meal, each once', () => {
    const planned = cardOf('Beef and broccoli').recipe.id;
    const choices = choicesFor(cards, nobody, 'breakfast', [planned]);
    expect(choices[0]!.recipe.id).toBe(planned);
    expect(choices[1]!.recipe.meals).toContain('breakfast');
    expect(choices.length).toBeLessThanOrEqual(6);
    expect(new Set(choices).size).toBe(choices.length);
  });

  it('forgets a planned recipe that is gone', () => {
    expect(choicesFor(cards, nobody, 'lunch', ['gone'])).toEqual(
      choicesFor(cards, nobody, 'lunch', []),
    );
  });

  it('gives only reasons that are true', () => {
    const omelette = cardOf('Spinach and cheddar omelette');
    expect(reasonsFor(omelette, false)).toEqual([
      'Uses up spinach',
      expect.stringMatching(/^You have/),
      'Ready in 11 min',
    ]);
    expect(reasonsFor(omelette, true)[0]).toBe('On your plan today');
  });
});

describe('the freezer', () => {
  it('is offered for what freezes well and is not in there already', () => {
    expect(canFreeze(food('Chicken breast', { category: 'meat' }))).toBe(true);
    expect(canFreeze(food('Peas', { category: 'vegetables', storage_location: 'freezer' }))).toBe(
      false,
    );
    expect(canFreeze(food('Romaine lettuce', { category: 'vegetables' }))).toBe(false);
    expect(canFreeze(food('Eggs', { category: 'eggs' }))).toBe(false);
  });
});

describe('the fridge check', () => {
  it('asks about the refrigerator first and leaves out what is gone', () => {
    const list = toCheck([
      food('Peas', { storage_location: 'freezer' }),
      food('Rice', { storage_location: 'pantry' }),
      food('Mustard', { category: 'condiments' }),
      food('Milk', { category: 'dairy' }),
      food('Ham', { consumed_at: '2026-12-25T10:00:00Z' }),
    ]);
    expect(list.map(({ name }) => name)).toEqual(['Milk', 'Mustard', 'Rice', 'Peas']);
  });
});

describe('leftovers', () => {
  it('go in the refrigerator for three days', () => {
    expect(leftoverFields('Chili', 1, TODAY)).toMatchObject({
      name: 'Leftovers: Chili',
      quantity: 1,
      unit: 'serving',
      storage_location: 'refrigerator',
      expiration_date: '2026-12-29',
    });
    expect(leftoverFields('x'.repeat(200), 2, TODAY).name).toHaveLength(120);
  });

  it('are never taken for an ingredient, and have a picture of their own', () => {
    const asked = new Set(
      cookbook.flatMap(({ ingredients }) => ingredients.map(([, , name]) => matchKey(name))),
    );
    const drawing = findDrawing('Leftovers: Soup');
    expect(drawing).not.toBeNull();
    for (const title of [...cookbook.map((one) => one.title), 'Rice', 'Chicken']) {
      const { name } = leftoverFields(title, 2, TODAY);
      expect(isLeftovers(name)).toBe(true);
      expect(matchKeys(name).filter((key) => asked.has(key))).toEqual([]);
      expect(findDrawing(name)).toBe(drawing);
    }
  });
});

describe('the usuals', () => {
  const cooked = (title: string, day: number, feedback: 'loved' | 'disliked' | null = null) => ({
    recipe_id: cardOf(title).recipe.id,
    cooked_at: `2026-12-${day}T18:00:00Z`,
    feedback: feedback as never,
  });

  it('are what is cooked most, then most recently, without what was not liked last time', () => {
    const history = [
      cooked('Grilled cheese', 10),
      cooked('Chicken noodle soup', 12),
      cooked('Grilled cheese', 14, 'disliked'),
      cooked('Banana pancakes', 15),
      cooked('Banana pancakes', 16),
      cooked('Mac and cheese', 20),
      { recipe_id: null, cooked_at: '2026-12-21T18:00:00Z', feedback: null },
    ];
    expect(
      usualsFrom(cards, history, 5).map(({ card, times }) => [card.recipe.title, times]),
    ).toEqual([
      ['Banana pancakes', 2],
      ['Mac and cheese', 1],
      ['Chicken noodle soup', 1],
    ]);
    expect(usualsFrom(cards, history, 1)).toHaveLength(1);
    expect(usualsFrom(cards, [], 5)).toEqual([]);
  });
});
