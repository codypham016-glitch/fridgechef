import {
  checkability,
  findConflicts,
  findDisliked,
} from '../supabase/functions/_shared/food-rules';

const made = (names: string[], steps: string[] = [], title = 'Dinner') => ({
  title,
  steps,
  ingredients: names.map((name) => ({ name, swap: null })),
});
const breaks = (limit: string, name: string) => findConflicts(made([name]), [limit]).length > 0;

describe('allergies', () => {
  test.each([
    [
      'Milk',
      'Butter, Heavy cream, Greek yogurt, Parmesan, Ghee, Pesto, Ranch dressing, Half and half',
    ],
    ['Eggs', 'Eggs, Egg noodles, Mayonnaise, Aioli, Brioche buns'],
    ['Fish', 'Salmon fillets, Anchovies, Fish sauce, Worcestershire sauce, Tuna, Dashi'],
    ['Shellfish', 'Shrimp, Prawns, Oyster sauce, Mussels, Squid, Red curry paste'],
    [
      'Tree nuts',
      'Almonds, Almond milk, Walnuts, Pesto, Cashew butter, Pine nuts, Mixed nuts, Marzipan',
    ],
    ['Peanuts', 'Peanut butter, Peanuts, Satay sauce, Mixed nuts, Nut butter'],
    [
      'Wheat',
      'All-purpose flour, Spaghetti, Soy sauce, Breadcrumbs, Couscous, Flour tortillas, Beer',
    ],
    ['Soy', 'Soy sauce, Tofu, Miso paste, Edamame, Tempeh, Teriyaki sauce'],
    ['Sesame', 'Tahini, Hummus, Sesame oil, Everything bagel seasoning, Za’atar'],
  ])('%s is found under its other names', (limit, names) => {
    for (const name of names.split(', ')) expect([name, breaks(limit, name)]).toEqual([name, true]);
  });

  test.each([
    [
      'Milk',
      'Oat milk, Coconut milk, Peanut butter, Butternut squash, Butter beans, Cream of tartar, Vegan butter, Dairy-free yogurt, Vegan cream cheese, Swiss chard, Eggplant',
    ],
    ['Eggs', 'Eggplant, Vegan mayonnaise, Flax egg'],
    ['Fish', 'Chicken, Oyster mushrooms'],
    ['Shellfish', 'Oyster mushrooms, Salmon'],
    ['Tree nuts', 'Nutmeg, Butternut squash, Water chestnuts, Peanut butter'],
    ['Peanuts', 'Pine nuts, Nutmeg, Peas'],
    [
      'Wheat',
      'Rice noodles, Corn tortillas, Almond flour, Buckwheat flour, Gluten-free pasta, Gluten-free all-purpose flour, Rolled oats, Rice paper',
    ],
    ['Soy', 'Coconut aminos, Green beans'],
  ])('%s does not rule out names that only sound like it', (limit, names) => {
    for (const name of names.split(', '))
      expect([name, breaks(limit, name)]).toEqual([name, false]);
  });

  test('a free-from label covers one group, not all of them', () => {
    expect(breaks('Soy', 'Gluten-free soy sauce')).toBe(true);
    expect(breaks('Tree nuts', 'Vegan cashew cheese')).toBe(true);
    expect(breaks('Milk', 'Vegan soup with butter')).toBe(true);
  });

  test('typed allergies are understood, or at least looked for by name', () => {
    expect(breaks('nuts', 'Walnuts')).toBe(true);
    expect(breaks('Peanut allergy', 'Peanut butter')).toBe(true);
    expect(breaks('gluten', 'Pearl barley')).toBe(true);
    expect(breaks('shrimp', 'Prawns')).toBe(true);
    expect(breaks('Mustard', 'Dijon mustard')).toBe(true);
    expect(breaks('Kiwis', 'Kiwi')).toBe(true);
    expect(breaks('Mustard', 'Ketchup')).toBe(false);
    expect(checkability('Milk')).toBe('foods');
    expect(checkability('Mustard')).toBe('name');
    expect(checkability('High-protein')).toBe('none');
  });
});

describe('diets', () => {
  test.each([
    [
      'Vegetarian',
      'Chicken broth, Bacon, Salmon, Gelatin, Anchovies',
      'Eggs, Cheddar, Kidney beans, Veggie burgers, Vegan sausage',
    ],
    ['Vegan', 'Honey, Eggs, Butter, Beef', 'Tofu, Coconut milk, Maple syrup, Honeydew melon'],
    ['Pescatarian', 'Chicken, Ham', 'Salmon, Shrimp'],
    ['Halal', 'Pork chops, White wine, Pancetta, Mirin', 'Chicken, Red wine vinegar, Turkey bacon'],
    ['Kosher', 'Bacon, Shrimp, Catfish', 'Salmon, Chicken'],
    [
      'Gluten-free',
      'Pearl barley, Pasta, Soy sauce, Malt vinegar',
      'Rice, Gluten-free pasta, Quinoa',
    ],
    ['Dairy-free', 'Butter, Feta', 'Oat milk'],
    ['Low-carb', 'Rice, Potatoes, Sugar', 'Cauliflower rice, Lemon juice, Chicken'],
  ])('%s', (diet, broken, fine) => {
    for (const name of broken.split(', ')) expect([name, breaks(diet, name)]).toEqual([name, true]);
    for (const name of fine.split(', ')) expect([name, breaks(diet, name)]).toEqual([name, false]);
  });

  test('kosher keeps meat and milk apart', () => {
    expect(findConflicts(made(['Beef', 'Cheddar']), ['Kosher'])[0]?.found).toBe(
      'beef with cheddar',
    );
  });
});

describe('the whole recipe is read', () => {
  test('a food that is only in a step, the title or a swap counts', () => {
    expect(findConflicts(made(['Rice'], ['Finish with butter.']), ['Milk'])).toEqual([
      { restriction: 'Milk', found: 'butter' },
    ]);
    expect(findConflicts(made(['Rice'], [], 'Shrimp fried rice'), ['Shellfish'])).toHaveLength(1);
    const swap = { ...made([]), ingredients: [{ name: 'Olive oil', swap: 'Butter, same amount' }] };
    expect(findConflicts(swap, ['Milk'])).toHaveLength(1);
  });

  test('a step may shorten the name of a safe ingredient', () => {
    const oats = made(['Oat milk', 'Rice noodles'], ['Add the milk and the noodles.']);
    expect(findConflicts(oats, ['Milk', 'Wheat'])).toEqual([]);
    const both = made(['Oat milk', 'Butter'], ['Add the milk.']);
    expect(findConflicts(both, ['Milk'])).toHaveLength(1);
  });

  test('cooking words are not foods', () => {
    const steps = [
      'Wrap in foil and roll up.',
      'Toast the seeds until nutty.',
      'Simmer until creamy.',
    ];
    expect(findConflicts(made(['Rice'], steps), ['Wheat', 'Milk', 'Tree nuts', 'Fish'])).toEqual(
      [],
    );
  });

  test('names the most telling food', () => {
    expect(findConflicts(made(['Soy sauce']), ['Wheat'])[0]?.found).toBe('soy sauce');
  });
});

test('dislikes match whole words in the title and ingredients', () => {
  const recipe = made(['Black olives', 'Corn'], [], 'Mushroom rice');
  expect(findDisliked(recipe, ['olive', 'Mushrooms', 'peppercorn', ''])).toEqual([
    'olive',
    'Mushrooms',
  ]);
});
