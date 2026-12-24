// Accounts and sample data for browser tests and screenshots. Local Supabase only.
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'http://127.0.0.1:54321';
if (!/127\.0\.0\.1|localhost/.test(SUPABASE_URL))
  throw new Error('Tests run against a local Supabase only');
export const PASSWORD = 'kitchen123';

export const admin = createClient(SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const day = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
};

async function must(request) {
  const { data, error } = await request;
  if (error) throw new Error(error.message);
  return data;
}

/** A confirmed account that has finished setting up. */
export async function createPerson({ name = 'Robin', onboarded = true, ...preferences } = {}) {
  const email = `person-${randomUUID().slice(0, 8)}@example.test`;
  const { user } = await must(
    admin.auth.admin.createUser({
      email,
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: name },
    }),
  );
  if (onboarded) {
    await must(
      admin
        .from('profiles')
        .update({ onboarded_at: new Date().toISOString(), household_size: 2 })
        .eq('id', user.id),
    );
  }
  if (Object.keys(preferences).length) {
    await must(admin.from('user_preferences').update(preferences).eq('user_id', user.id));
  }
  return { id: user.id, email };
}

const foods = [
  ['Spinach', 'vegetables', 'refrigerator', 200, 'g', 1],
  ['Milk', 'dairy', 'refrigerator', 1, 'l', 2],
  ['Chicken breast', 'meat', 'refrigerator', 400, 'g', 2],
  ['Eggs', 'eggs', 'refrigerator', 8, null, 9],
  ['Cheddar', 'dairy', 'refrigerator', 250, 'g', 14],
  ['Tomatoes', 'vegetables', 'refrigerator', 5, null, 4],
  ['Lemon', 'fruits', 'refrigerator', 2, null, 12],
  ['Strawberries', 'fruits', 'refrigerator', 250, 'g', 1],
  ['Peas', 'frozen_foods', 'freezer', 500, 'g', 120],
  ['Bread', 'bread', 'freezer', 1, 'loaf', 60],
  ['Pasta', 'pasta', 'pantry', 500, 'g', 300],
  ['Rice', 'grains', 'pantry', 1, 'kg', null],
  ['Olive oil', 'condiments', 'pantry', 500, 'ml', null],
  ['Garlic', 'vegetables', 'pantry', 4, 'cloves', null],
];

const recipes = [
  {
    title: 'Lemon chicken with spinach',
    description: 'A quick pan dinner with a bright, garlicky sauce.',
    meals: ['dinner'],
    prep_minutes: 10,
    cook_minutes: 20,
    equipment: ['Frying pan'],
    ingredients: [
      ['Chicken breast', 400, 'g'],
      ['Spinach', 200, 'g'],
      ['Lemon', 1, null],
      ['Garlic', 2, 'cloves'],
      ['Olive oil', 2, 'tbsp'],
      ['Honey', 1, 'tbsp'],
    ],
    steps: [
      ['Slice the chicken into strips. Chop the garlic and squeeze the lemon.'],
      [
        'Heat the oil in a frying pan over medium heat. Cook the chicken until it reaches 165°F (74°C) inside.',
        600,
      ],
      ['Add the garlic, lemon juice and honey. Let it bubble until glossy.', 120],
      ['Stir in the spinach until it wilts, then serve.'],
    ],
  },
  {
    title: 'Tomato and pea pasta',
    description: 'Pantry pasta with sweet peas and melted cheddar.',
    meals: ['lunch', 'dinner'],
    prep_minutes: 5,
    cook_minutes: 15,
    equipment: ['Pot'],
    ingredients: [
      ['Pasta', 200, 'g'],
      ['Tomatoes', 3, null],
      ['Peas', 150, 'g'],
      ['Cheddar', 60, 'g'],
      ['Garlic', 1, 'cloves'],
    ],
    steps: [
      ['Boil the pasta.', 600],
      ['Chop the tomatoes and cook them with the garlic until soft.', 480],
      ['Stir in the peas, pasta and cheese.'],
    ],
  },
  {
    title: 'Spinach and cheddar omelette',
    description: 'Eggs, greens and cheese in ten minutes.',
    meals: ['breakfast', 'lunch'],
    prep_minutes: 5,
    cook_minutes: 5,
    equipment: ['Frying pan'],
    ingredients: [
      ['Eggs', 4, null],
      ['Spinach', 60, 'g'],
      ['Cheddar', 40, 'g'],
      ['Milk', 30, 'ml'],
    ],
    steps: [
      ['Beat the eggs with the milk.'],
      ['Cook the spinach for a minute, pour in the eggs and add the cheese.', 180],
      ['Fold and serve.'],
    ],
  },
];

/** A kitchen in use: food, recipes, a few planned meals and a shopping list. The recipes are
 *  written here by hand, marked as AI so that screens look as they do with real suggestions. */
export async function fillKitchen(userId) {
  await must(
    admin.from('ingredients').insert(
      foods.map(([name, category, storage_location, quantity, unit, days]) => ({
        user_id: userId,
        name,
        category,
        storage_location,
        quantity,
        unit,
        expiration_date: days === null ? null : day(days),
        expiration_date_type: days === null ? null : 'manufacturer_label',
      })),
    ),
  );
  const ids = [];
  for (const { ingredients, steps, ...recipe } of recipes) {
    const { id } = await must(
      admin
        .from('recipes')
        .insert({
          ...recipe,
          user_id: userId,
          source: 'ai',
          difficulty: 'easy',
          servings: 2,
          is_favorite: ids.length === 0,
          instructions: steps.map(([text, timer_seconds = null]) => ({ text, timer_seconds })),
        })
        .select('id')
        .single(),
    );
    ids.push(id);
    await must(
      admin.from('recipe_ingredients').insert(
        ingredients.map(([ingredient_name, quantity, unit], position) => ({
          recipe_id: id,
          user_id: userId,
          position,
          ingredient_name,
          quantity,
          unit,
          is_essential: true,
        })),
      ),
    );
  }
  await must(
    admin.from('planned_meals').insert([
      {
        user_id: userId,
        recipe_id: ids[0],
        scheduled_date: day(0),
        meal_type: 'dinner',
        servings: 2,
      },
      {
        user_id: userId,
        recipe_id: ids[2],
        scheduled_date: day(1),
        meal_type: 'breakfast',
        servings: 2,
      },
      {
        user_id: userId,
        recipe_id: ids[1],
        scheduled_date: day(2),
        meal_type: 'dinner',
        servings: 2,
      },
    ]),
  );
  const list = await must(
    admin
      .from('shopping_lists')
      .insert({ user_id: userId, name: 'Shopping list', is_current: true })
      .select('id')
      .single(),
  );
  await must(
    admin.from('shopping_items').insert(
      [
        ['Honey', 'pantry', 1, 'jar'],
        ['Bananas', 'produce', 6, null],
        ['Yogurt', 'dairy', 2, 'tubs'],
        ['Coffee', 'pantry', 1, 'bag', true],
      ].map(([ingredient_name, category, quantity, unit, is_purchased = false]) => ({
        user_id: userId,
        shopping_list_id: list.id,
        ingredient_name,
        category,
        quantity,
        unit,
        is_purchased,
      })),
    ),
  );
  return { recipeIds: ids };
}

/** The newest email to someone, from the local mail catcher. */
export async function readEmail(address, subject) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const found = await (
      await fetch(
        `http://127.0.0.1:54324/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`,
      )
    ).json();
    const message = found.messages?.find((one) => one.Subject.includes(subject));
    if (message) {
      const { HTML } = await (
        await fetch(`http://127.0.0.1:54324/api/v1/message/${message.ID}`)
      ).json();
      return HTML.match(/href="([^"]+)"/)[1].replaceAll('&amp;', '&');
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No email "${subject}" to ${address}`);
}
