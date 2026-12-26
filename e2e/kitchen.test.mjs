import assert from 'node:assert/strict';
import { test } from 'node:test';

import { APP, signedIn, useBrowser } from './browser.mjs';
import { admin, createPerson, fillKitchen } from './support.mjs';

useBrowser();

const rows = async (table, userId) => {
  const { data, error } = await admin.from(table).select('*').eq('user_id', userId);
  if (error) throw new Error(error.message);
  return data;
};

test('food is added, corrected and used up', async () => {
  const person = await createPerson();
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/ingredients/new`);
  await page.getByLabel('Name').fill('Carrots');
  await page.getByLabel('Amount').fill('lots');
  const add = page.getByRole('button', { name: 'Add ingredient' });
  await add.click();
  await page.getByText('Enter a number like 2 or 0.5').waitFor();
  await page.getByLabel('Amount').fill('6');
  await add.dblclick();
  await page.getByText('Carrots').first().waitFor();
  assert.equal((await rows('ingredients', person.id)).length, 1, 'a double tap adds one');

  const [{ id }] = await rows('ingredients', person.id);
  await page.goto(`${APP}/ingredients/${id}`);
  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Amount').fill('4');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText('Carrots updated').waitFor();
  assert.equal((await rows('ingredients', person.id))[0].quantity, 4);

  await page.goto(`${APP}/ingredients/${id}`);
  await page.getByRole('button', { name: 'Used it up' }).click();
  await page.waitForURL(/kitchen|\/$/);
  assert.notEqual((await rows('ingredients', person.id))[0].consumed_at, null);
  assert.deepEqual(faults, []);
});

test('an empty kitchen is filled with a few taps', async () => {
  const person = await createPerson();
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/kitchen`);
  await page.getByRole('checkbox', { name: 'Eggs' }).click();
  await page.getByRole('checkbox', { name: 'Milk' }).click();
  await page.getByRole('button', { name: 'Add 2 items' }).dblclick();
  await page.getByRole('region', { name: 'Refrigerator' }).waitFor();
  const added = await rows('ingredients', person.id);
  assert.deepEqual(added.map(({ name }) => name).sort(), ['Eggs', 'Milk']);
  assert.ok(added.every(({ expiration_date }) => expiration_date === null));
  assert.deepEqual(faults, []);
});

test('groceries are picked by type and brand, for the kitchen and for the list', async () => {
  const person = await createPerson();
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/groceries`);
  await page.getByRole('checkbox', { name: 'Whole milk', exact: true }).click();
  await page.getByRole('radio', { name: 'Hood', exact: true }).click();
  await page.getByLabel('Search groceries and brands').fill('oatly');
  await page.getByRole('checkbox', { name: 'Oat milk, Oatly' }).click();
  await page.getByLabel('Search groceries and brands').fill('zorblax stew');
  await page.getByRole('heading', { name: 'Not in our list' }).waitFor();
  await page.getByLabel('Brand, if it matters').fill('Home');
  await page.getByRole('button', { name: 'Pick this' }).click();
  await page.getByRole('checkbox', { name: 'zorblax stew, Home' }).waitFor();
  await page.getByRole('button', { name: 'Add 3 items' }).dblclick();
  await page.getByText('3 items added to your kitchen').waitFor();
  const added = await rows('ingredients', person.id);
  assert.deepEqual(added.map(({ name, brand }) => `${brand} ${name}`).sort(), [
    'Home zorblax stew',
    'Hood Whole milk',
    'Oatly Oat milk',
  ]);

  await page.goto(`${APP}/groceries?to=shopping`);
  await page.getByRole('radio', { name: 'Vegetables' }).click();
  await page.getByRole('checkbox', { name: 'Roma tomatoes' }).click();
  await page.getByLabel('Search groceries and brands').fill('oatly');
  await page.getByRole('checkbox', { name: 'Oat milk, Oatly' }).click();
  await page.getByRole('button', { name: 'Add 2 items' }).dblclick();
  await page.getByText('2 items added to your list').waitFor();
  const listed = await rows('shopping_items', person.id);
  assert.deepEqual(listed.map((item) => `${item.category}: ${item.ingredient_name}`).sort(), [
    'dairy: Oatly oat milk',
    'produce: Roma tomatoes',
  ]);
  assert.deepEqual(faults, []);
});

test('using food in time cheers up the fridge and starts a streak, and undoing takes it back', async () => {
  const person = await createPerson();
  await fillKitchen(person.id);
  // Left past its date, so the streak has to ask for both kinds of dated food.
  await admin.from('ingredients').insert({
    user_id: person.id,
    name: 'Yogurt',
    storage_location: 'refrigerator',
    expiration_date: '2026-01-05',
    expiration_date_type: 'user_entered',
  });
  const { page, faults } = await signedIn(person);
  await page.goto(APP);
  await page.getByText('Spinach and Strawberries first, please! Use by tomorrow.').waitFor();
  await page.getByText('Start a rescue streak').waitFor();

  await page.getByRole('button', { name: /^Used it up.*Spinach/ }).click();
  await page.getByText(/^Spinach saved!/).waitFor();
  await page.getByText('1-week rescue streak').waitFor();

  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByText('Spinach and Strawberries first, please! Use by tomorrow.').waitFor();
  await page.getByText('Start a rescue streak').waitFor();
  assert.deepEqual(faults, []);
});

test('a fridge check clears out what is gone, puts it on the list, and can be undone', async () => {
  const person = await createPerson();
  await fillKitchen(person.id);
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/kitchen`);
  await page.getByRole('link', { name: 'Fridge check' }).click();
  await page.getByRole('checkbox', { name: /^Eggs/ }).click();
  await page.getByRole('checkbox', { name: /^Milk/ }).click();
  await page.getByRole('checkbox', { name: /shopping list/ }).click();
  await page.getByRole('button', { name: 'Clear them out' }).click();
  await page.getByText('2 things cleared out').waitFor();
  const gone = async () =>
    (await rows('ingredients', person.id))
      .filter(({ consumed_at }) => consumed_at !== null)
      .map(({ name }) => name)
      .sort();
  assert.deepEqual(await gone(), ['Eggs', 'Milk']);
  const listed = (await rows('shopping_items', person.id)).map((item) => item.ingredient_name);
  assert.ok(listed.includes('Eggs') && listed.includes('Milk'));

  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByText('2 things back in your kitchen').waitFor();
  assert.deepEqual(await gone(), []);
  assert.deepEqual(faults, []);
});

test('food is moved to the freezer from the box, and leftovers go in the kitchen once', async () => {
  const person = await createPerson();
  const { recipeIds } = await fillKitchen(person.id);
  const { page, faults } = await signedIn(person);
  await page.getByRole('radio', { name: /^Chicken breast/ }).click();
  await page.getByRole('button', { name: /^Freeze it/ }).click();
  await page.getByText('Chicken breast is in the freezer now').waitFor();
  const chicken = async () =>
    (await rows('ingredients', person.id)).find(({ name }) => name === 'Chicken breast');
  assert.equal((await chicken()).storage_location, 'freezer');
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('radio', { name: /^Chicken breast/ }).waitFor();
  assert.equal((await chicken()).storage_location, 'refrigerator');

  await page.goto(`${APP}/cooking/${recipeIds[0]}`);
  await page.getByRole('button', { name: 'Start cooking' }).click();
  await page.getByText('Step 1 of 4').waitFor();
  for (const step of [2, 3, 4]) {
    await page.keyboard.press('ArrowRight');
    await page.getByText(`Step ${step} of 4`).waitFor();
  }
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page
    .getByRole('group', { name: 'Any leftovers?' })
    .getByRole('button', { name: 'More' })
    .click();
  await page.getByRole('button', { name: /^(Update my kitchen|Finish)$/ }).dblclick();
  await page.getByText('Eat me first').first().waitFor();
  const kept = (await rows('ingredients', person.id)).filter(({ name }) =>
    name.startsWith('Leftovers: '),
  );
  assert.equal(kept.length, 1);
  assert.equal(kept[0].quantity, 1);
  assert.deepEqual(faults, []);
});

test('trying again after a lost answer saves food once', async () => {
  const person = await createPerson();
  const { page, context } = await signedIn(person);
  let lose = true;
  await context.route('**/rest/v1/ingredients*', async (route) => {
    if (route.request().method() !== 'POST' || !lose) return route.fallback();
    lose = false;
    await route.fetch();
    await route.abort();
  });
  await page.goto(`${APP}/ingredients/new`);
  await page.getByLabel('Name').fill('Leeks');
  const add = page.getByRole('button', { name: 'Add ingredient' });
  await add.click();
  await page.getByRole('alert').first().waitFor();
  assert.equal((await rows('ingredients', person.id)).length, 1, 'the first try did arrive');
  await add.click();
  await page.waitForURL((url) => url.pathname !== '/ingredients/new');
  assert.equal((await rows('ingredients', person.id)).length, 1);
});

test('AI asks for permission, respects an allergy, and its recipes can be bought for', async () => {
  const person = await createPerson({ allergies: ['Peanuts'] });
  await fillKitchen(person.id);
  const before = (await rows('recipes', person.id)).length;
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/recipes/find`);
  await page.getByRole('heading', { name: 'Use AI features?' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Find recipes' }).count(), 0);
  await page.getByRole('button', { name: /^Allow/ }).click();
  await page.getByRole('button', { name: 'Find recipes' }).click();
  await page.waitForURL(/\/recipes$/, { timeout: 30_000 });

  const recipes = await rows('recipes', person.id);
  assert.equal(recipes.length, before + 1, 'the peanut recipe is dropped');
  const found = recipes.find(({ title }) => title === 'Test rice with tomatoes');
  await page.goto(`${APP}/recipes/${found.id}`);
  await page.getByText('Written by AI').first().waitFor();
  await page.getByRole('button', { name: /^Add 1 item to shopping list/ }).click();
  await page.getByText('1 item added to your list').waitFor();
  assert.ok(
    (await rows('shopping_items', person.id)).some(
      ({ ingredient_name }) => ingredient_name === 'Basil',
    ),
  );

  await page.getByRole('button', { name: 'Report this recipe' }).click();
  await page.getByRole('radio', { name: "Doesn't make sense" }).click();
  await page.getByRole('button', { name: 'Send report' }).click();
  await page.getByText("We'll look at it.").waitFor();
  assert.equal((await rows('content_reports', person.id)).length, 1);
  assert.deepEqual(faults, []);
});

test('the shopping list is written, crossed off and cleared', async () => {
  const person = await createPerson();
  const { page } = await signedIn(person);
  await page.goto(`${APP}/shopping`);
  const entry = page.getByLabel('Add an item');
  await entry.fill('2 lemons');
  await entry.press('Enter');
  const lemons = page.getByRole('checkbox', { name: /lemons/i });
  await lemons.waitFor();
  await lemons.click();
  await page.getByRole('button', { name: 'Clear crossed off' }).click();
  await page.getByText('1 item cleared').waitFor();
  const [item] = await rows('shopping_items', person.id);
  assert.equal(item.quantity, 2);
  assert.notEqual(item.cleared_at, null);
});

test('stores near a ZIP code are found, and a price says where something was cheapest', async () => {
  const person = await createPerson();
  const { page, context, faults } = await signedIn(person);
  // The USDA's list, with fixed answers. That the real one still answers like this is not tested here.
  await context.route('https://services1.arcgis.com/**', (route) => {
    const query = new URL(route.request().url()).searchParams;
    const store = (id, name, address, latitude) => ({
      attributes: {
        ObjectId: id,
        Store_Name: name,
        Store_Type: 'Supermarket',
        Store_Street_Address: address,
        City: 'Houston',
        State: 'TX',
        Latitude: latitude,
        Longitude: -95.43,
      },
    });
    const features = query.has('outStatistics')
      ? [{ attributes: { lat: 29.72, lon: -95.43 } }]
      : [
          store(1, 'ALDI 78018 78018', '3618 Old Spanish Trl', 29.73),
          store(2, 'HEB Food Store 744', '3663 Washington Ave', 29.74),
          store(3, 'HEB Food Store 630', '1701 W Alabama St', 29.75),
          store(4, 'POP SUPER MARKET 01', '6371 Windswept Ln', 29.76),
          store(5, "Trader Joe's 426", '2922 S Shepherd Dr', 29.77),
        ];
    return route.fulfill({ json: { features }, headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.goto(`${APP}/shopping`);
  const entry = page.getByLabel('Add an item');
  await entry.fill('eggs');
  await entry.press('Enter');
  // Kroger too: an answer shaped like its documentation, already read by our function.
  const asked = [];
  await page.route('**/functions/v1/kroger-deals', (route) => {
    asked.push(route.request().postDataJSON());
    return route.fulfill({
      json: {
        status: 'ok',
        store: {
          name: 'Kroger - Test',
          address: '5150 Buffalo Speedway, Houston',
          place: { latitude: 30.08, longitude: -95.43 },
        },
        foods: [
          {
            food: 'eggs',
            items: [
              {
                id: '1',
                name: 'Kroger® Large Eggs',
                size: '12 ct',
                regular: 3.99,
                promo: 2.99,
                url: null,
              },
            ],
          },
        ],
      },
      headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' },
    });
  });
  // Instacart: the button makes a page from the list, only when it is pressed.
  const sent = [];
  await page.route('**/functions/v1/instacart-list', (route) => {
    const input = route.request().postDataJSON();
    if (input.items) sent.push(input.items);
    const url = 'https://www.instacart.com/store/shopping_lists/1';
    return route.fulfill({
      json: input.items ? { status: 'ok', url } : { status: 'ready' },
      headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' },
    });
  });
  await page
    .context()
    .route('https://www.instacart.com/**', (route) => route.fulfill({ body: 'Instacart' }));
  await page.reload();
  const shop = page.getByRole('button', { name: 'Shop on Instacart' });
  await shop.waitFor();
  assert.deepEqual(sent, []);
  const opened = page.waitForEvent('popup');
  await shop.click();
  await (await opened).waitForURL('https://www.instacart.com/store/shopping_lists/1');
  assert.deepEqual(sent, [[{ name: 'Eggs', quantity: null, unit: null }]]);
  await (await opened).close();

  await page.getByRole('link', { name: /Deals near you/ }).click();

  await page.getByLabel('ZIP code').fill('77005');
  await page.getByRole('button', { name: 'Find stores' }).click();
  await page.getByRole('button', { name: 'Weekly ad, ALDI' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Weekly ad, H-E-B' }).count(), 1);
  await page.getByRole('button', { name: 'Search for its ad, Pop Super Market' }).waitFor();
  await page.getByText('Kroger® Large Eggs').waitFor();
  await page.getByText('5150 Buffalo Speedway, Houston, about 25 miles').waitFor();
  await page.getByText('12 ct, usually $3.99').waitFor();
  assert.deepEqual(asked, [{ zip: '77005', foods: ['Eggs'] }]);

  await page.goto(`${APP}/shopping`);
  await page.getByText(/This week at .*ALDI/).waitFor();
  await page.getByRole('link', { name: /Where to buy/ }).click();

  for (const [store, price] of [
    ['Target', '3.49'],
    ['ALDI', '2.49'],
  ]) {
    await page.getByRole('link', { name: /Eggs/ }).click();
    await page.getByLabel('Price', { exact: true }).fill(price);
    await page.getByRole('radio', { name: store, exact: true }).click();
    await page.getByLabel('Size').fill('12');
    await page.getByRole('button', { name: 'Save price' }).click();
    await page.waitForURL((url) => url.pathname === '/shopping/prices');
    await page.getByRole('region', { name: store, exact: true }).waitFor();
  }
  await page.getByText(/3\.49 for 12 at Target/).waitFor();
  assert.equal((await rows('price_notes', person.id)).length, 2);
  assert.deepEqual(faults, []);
});

test('a meal is put on a day and shows in the week', async () => {
  const person = await createPerson();
  const { recipeIds } = await fillKitchen(person.id);
  await admin.from('planned_meals').delete().eq('user_id', person.id);
  const { page } = await signedIn(person);
  await page.goto(`${APP}/recipes/${recipeIds[1]}`);
  await page.getByRole('link', { name: 'Add to my week' }).click();
  await page.getByRole('button', { name: 'Add to my week' }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/plan/add'));
  assert.equal((await rows('planned_meals', person.id)).length, 1);
});

test('food goals explain a recipe, and replacing a meal changes the week', async () => {
  const person = await createPerson();
  const { recipeIds } = await fillKitchen(person.id);
  await admin.from('planned_meals').delete().eq('user_id', person.id);
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/settings/preferences`);
  await page.getByRole('checkbox', { name: 'Fuel for active days' }).click();
  await page.getByRole('button', { name: /^Save/ }).click();
  await page.waitForURL((url) => url.pathname !== '/settings/preferences');
  const [preferences] = await rows('user_preferences', person.id);
  assert.deepEqual(preferences.food_goals, ['active']);

  await page.goto(`${APP}/recipes/${recipeIds[1]}`);
  await page.getByRole('heading', { name: 'Why this recipe' }).waitFor();
  await page.getByText(/^Fuel for active days: \d+ g of protein/).waitFor();
  await page.getByRole('heading', { name: 'Nutrition, estimated' }).waitFor();

  const today = await page.evaluate(() => new Date().toLocaleDateString('en-CA'));
  const plan = (recipe_id) =>
    admin
      .from('planned_meals')
      .insert({
        user_id: person.id,
        recipe_id,
        scheduled_date: today,
        meal_type: 'dinner',
        servings: 2,
      })
      .select('id')
      .single();
  const { data: first, error } = await plan(recipeIds[0]);
  assert.equal(error, null);
  await page.goto(`${APP}/recipes?section=week&insights=open`);
  await page.getByRole('listitem', { name: 'Meat: 1 of 1 meal' }).waitFor();

  await page.goto(`${APP}/plan/${first.id}`);
  await page.getByRole('button', { name: /^Remove/ }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/plan/'));
  await plan(recipeIds[1]);
  await page.goto(`${APP}/recipes?section=week&insights=open`);
  await page.getByRole('listitem', { name: 'Meat: 0 of 1 meal' }).waitFor();
  await page.getByText('Fuel for active days: 1 of 1 meal clearly fits').waitFor();
  assert.deepEqual(faults, []);
});

test('someone describes their own kitchen, and food and recipes follow it', async () => {
  const person = await createPerson();
  const { recipeIds } = await fillKitchen(person.id);
  await admin
    .from('recipes')
    .update({ equipment: ['Blender'] })
    .eq('id', recipeIds[0]);
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/kitchen`);
  await page.getByRole('link', { name: 'Set up my kitchen', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Stovetop' }).click();
  await page.getByRole('checkbox', { name: 'Honey' }).click();
  await page.getByLabel('In the freezer').fill('Garage freezer');
  await page.getByLabel('What should FridgeChef know?').fill('My son is allergic to nuts.');
  await page.getByText('Add allergies in Preferences too.').waitFor();
  await page.getByLabel('What should FridgeChef know?').fill('Our oven runs hot.');
  await page.getByRole('button', { name: 'Save my kitchen' }).click();
  await page.getByText('Your kitchen is saved').waitFor();
  const [saved] = await rows('user_preferences', person.id);
  assert.deepEqual(
    [saved.kitchen_equipment, saved.always_home, saved.freezer_spots, saved.kitchen_notes],
    [['Stovetop'], ['Honey'], ['Garage freezer'], 'Our oven runs hot.'],
  );

  const peas = (await rows('ingredients', person.id)).find(({ name }) => name === 'Peas');
  await page.goto(`${APP}/ingredients/${peas.id}`);
  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByRole('radio', { name: 'Garage freezer' }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.goto(`${APP}/kitchen`);
  await page.getByRole('region', { name: 'Garage freezer' }).getByText('Peas').waitFor();

  await page.goto(`${APP}/recipes/${recipeIds[0]}`);
  await page.getByText('Not in your kitchen: blender.').waitFor();
  await page.getByText('You always have this').waitFor();
  assert.deepEqual(faults, []);
});
