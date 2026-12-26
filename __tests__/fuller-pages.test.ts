import { findDrawing } from '@/features/inventory/food-picture';
import { keepingTip, keepingTips } from '@/features/inventory/keeping';
import { staplesToBuy, starterFields, starters } from '@/features/inventory/starters';
import { dishesFrom } from '@/features/site/dishes';

describe('tips for keeping food', () => {
  it('goes by what the food is', () => {
    expect(keepingTip('Organic baby spinach')).toBe(keepingTip('Lettuce'));
    expect(keepingTip('tomato')).toMatch(/counter/);
  });

  it.each(['Tomato sauce', 'Canned tomatoes', 'Frozen berries', 'Coconut milk', 'Peanut butter'])(
    'has none for %s',
    (name) => expect(keepingTip(name)).toBeNull(),
  );

  it('says each thing once', () => {
    const foods = ['Spinach', 'Kale', 'Salt', 'Milk'].map((name) => ({ name }));
    expect(keepingTips(foods, 3).map(({ food }) => food.name)).toEqual(['Spinach', 'Milk']);
  });
});

describe('foods to start with', () => {
  it('can all be drawn', () => {
    for (const name of starters) expect(findDrawing(name)).not.toBeNull();
  });

  it('go where most people keep them, without a made-up amount or date', () => {
    expect(starterFields('Milk')).toMatchObject({
      category: 'dairy',
      storage_location: 'refrigerator',
      quantity: null,
      expiration_date: null,
    });
    expect(starterFields('Pasta').storage_location).toBe('pantry');
  });

  it('counts a type of a food as that food', () => {
    expect(staplesToBuy(['Hood whole milk'], 3)).not.toContain('Milk');
    expect(staplesToBuy(['Oat milk'], 3)).toContain('Milk');
  });

  it('leaves out what is at home or on the list', () => {
    const names = staplesToBuy(['egg', 'Milk'], 3);
    expect(names).toEqual(['Tomatoes', 'Cheddar', 'Spinach']);
  });
});

describe('dishes on the front page', () => {
  it('puts what is complete first', () => {
    const [first] = dishesFrom(['Spinach', 'Eggs', 'Cheddar', 'Butter']);
    expect(first).toMatchObject({ title: 'Spinach and cheddar omelette', missing: [] });
  });

  it('has an idea for every single food, and none for nothing', () => {
    for (const name of starters) expect(dishesFrom([name]).length).toBeGreaterThan(0);
    expect(dishesFrom([])).toEqual([]);
  });
});
