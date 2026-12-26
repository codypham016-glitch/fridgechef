import { cookbook } from '@/constants/cookbook';
import { mealPhotos } from '@/constants/meal-photos';
import { groceries, shelves } from '@/features/groceries/catalog';
import { cardsWith, noFilters, filterCards, rankCards, toCards } from '@/features/recipes/browse';
import { cookbookFor, cookbookId, withCookbook } from '@/features/recipes/cookbook';
import { enoughFor, matchKey } from '@/features/recipes/match';
import { photoOf } from '@/features/recipes/photos';
import { swapNames, swapsFor } from '@/features/recipes/swaps';
import type { StockItem } from '@/services/shopping';

const TODAY = '2026-12-26';
const nobody = { allergies: [], dietary_preferences: [], disliked_ingredients: [] };
const food = (
  name: string,
  quantity: number | null = null,
  unit: string | null = null,
  expiration_date: string | null = null,
) =>
  ({
    id: name,
    name,
    quantity,
    unit,
    expiration_date,
    consumed_at: null,
    category: 'other',
  }) as unknown as StockItem;

describe('the cookbook', () => {
  const book = cookbookFor('someone');

  it('has complete recipes with names of their own', () => {
    expect(new Set(cookbook.map(({ slug }) => slug)).size).toBe(cookbook.length);
    expect(new Set(cookbook.map(({ title }) => title.toLowerCase())).size).toBe(cookbook.length);
    for (const { ingredients, steps, servings, meals, prep_minutes: prep } of book) {
      expect(ingredients.length).toBeGreaterThan(1);
      expect(steps.length).toBeGreaterThan(1);
      expect(meals.length).toBeGreaterThan(0);
      expect(servings).toBeGreaterThan(0);
      expect(prep).toBeGreaterThan(0);
    }
  });

  it('gives each person a copy with ids that stay the same', () => {
    expect(cookbookId('a', 'x')).toBe(cookbookId('a', 'x'));
    expect(cookbookId('a', 'x')).not.toBe(cookbookId('b', 'x'));
    const ids = book.flatMap(({ id, ingredients }) => [id, ...ingredients.map((one) => one.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);
    }
  });

  it('shows a dish once when someone has it themselves', () => {
    const own = { ...book[0]!, id: 'own', is_favorite: true };
    const all = withCookbook([own], 'someone');
    expect(all).toHaveLength(book.length);
    expect(all.filter(({ title }) => title === own.title)).toEqual([own]);
  });

  it('has a credited photograph for every recipe, and none without one', () => {
    const slugs = new Set(cookbook.map(({ slug }) => slug));
    expect(new Set(Object.keys(mealPhotos))).toEqual(slugs);
    for (const photo of Object.values(mealPhotos)) {
      expect(photo.author).not.toBe('');
      expect(photo.license).toMatch(/^(CC|Public domain)/);
      if (!/^(CC0|Public domain)/.test(photo.license)) {
        expect(photo.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\//);
      }
      expect(photo.page).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
    expect(photoOf('Grilled cheese')).not.toBeNull();
    expect(photoOf('Something nobody photographed')).toBeNull();
  });
});

describe('what to cook', () => {
  const stock = [
    food('Bread', 8, 'slices'),
    food('Cheddar', 250, 'g'),
    food('Butter', 200, 'g'),
    food('Bananas', 3, null, '2026-12-27'),
    food('Eggs', 6),
  ];
  const cards = toCards(cookbookFor('someone'), stock, nobody, TODAY);

  it('puts something that needs no shopping first', () => {
    expect(rankCards(cards)[0]!.match.missing).toEqual([]);
    const ready = filterCards(cards, 'ready', noFilters).map(({ recipe }) => recipe.title);
    expect(ready).toContain('Grilled cheese');
  });

  it('finds what uses the chosen food, the most of it first', () => {
    const withBoth = cardsWith(cards, [{ name: 'Bananas' }, { name: 'Eggs' }]);
    const uses = (index: number, name: string) =>
      withBoth[index]!.recipe.ingredients.some(
        (item) => matchKey(item.ingredient_name) === matchKey(name),
      );
    expect(uses(0, 'Bananas') && uses(0, 'Eggs')).toBe(true);
    expect(withBoth.every((_, index) => uses(index, 'Bananas') || uses(index, 'Eggs'))).toBe(true);
    expect(cardsWith(cards, [])).toHaveLength(cards.length);
    expect(cardsWith(cards, [{ name: 'Moon dust' }])).toEqual([]);
  });
});

describe('how much the kitchen can make', () => {
  const recipe = {
    servings: 2,
    ingredients: [
      {
        id: '1',
        ingredient_name: 'Eggs',
        quantity: 4,
        unit: null,
        is_essential: true,
        swap: null,
      },
      {
        id: '2',
        ingredient_name: 'Milk',
        quantity: 200,
        unit: 'ml',
        is_essential: true,
        swap: null,
      },
    ],
  };

  it('counts servings until something runs out, and names it', () => {
    const enough = enoughFor(recipe, [food('Eggs', 6), food('Milk', 1, 'l')], TODAY);
    expect(enough).toEqual({ servings: 3, runsOut: ['Eggs'], unsure: [] });
  });

  it('says what it could not measure', () => {
    const enough = enoughFor(recipe, [food('Eggs', 4), food('Milk')], TODAY);
    expect(enough).toMatchObject({ servings: 2, unsure: ['Milk'] });
  });

  it('makes nothing without something essential', () => {
    expect(enoughFor(recipe, [food('Eggs', 12)], TODAY).servings).toBe(0);
  });
});

describe('swaps', () => {
  it('only names food that can also be bought here', () => {
    const foods = shelves.flatMap((shelf) => shelf.foods);
    const sold = new Set([...foods, ...groceries].map(({ name }) => matchKey(name)));
    expect(swapNames.map(({ use }) => use).filter((use) => !sold.has(matchKey(use)))).toEqual([]);
  });

  it('offers what is at home first and nothing that breaks an allergy', () => {
    const offered = swapsFor('Butter', [food('Olive oil')], nobody, TODAY);
    expect(offered[0]).toMatchObject({ use: 'Olive oil', atHome: true });
    const vegan = { allergies: [], dietary_preferences: ['Vegan'] };
    expect(swapsFor('Milk', [], vegan, TODAY).map(({ use }) => use)).not.toContain('Yogurt');
    expect(swapsFor('constructor', [], nobody, TODAY)).toEqual([]);
  });
});
