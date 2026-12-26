import assert from 'node:assert/strict';
import { test } from 'node:test';

import { APP, signedIn, useBrowser, visitor } from './browser.mjs';
import { admin, createPerson, fillKitchen } from './support.mjs';

useBrowser();

const rows = async (table, userId) => {
  const { data, error } = await admin.from(table).select('*').eq('user_id', userId);
  if (error) throw new Error(error.message);
  return data;
};

test('someone writes down what they ate, compares it with their number and undoes a mistake', async () => {
  const person = await createPerson();
  const { recipeIds } = await fillKitchen(person.id);
  const { page, faults } = await signedIn(person);
  await page.getByRole('link', { name: 'Search', exact: true }).click();
  await page.getByRole('button', { name: 'Type it in' }).click();
  await page.getByLabel('What was it?').fill('Birthday cake');
  await page.getByLabel('Calories', { exact: true }).fill('350');
  await page.getByRole('button', { name: 'Add it' }).click();
  await page.getByText('Birthday cake added').waitFor();

  await page.goto(`${APP}/recipes/${recipeIds[0]}`);
  await page.getByRole('link', { name: 'I ate this' }).click();
  await page.getByRole('button', { name: /^Add/ }).last().click();
  await page.getByRole('button', { name: 'See the day' }).click();
  await page.getByRole('heading', { name: 'What I ate' }).waitFor();
  const eaten = await rows('food_log', person.id);
  assert.equal(eaten.length, 2);
  assert.ok(eaten.every(({ calories }) => calories > 0));

  await page.getByRole('button', { name: /My daily numbers/ }).click();
  await page.getByLabel('Calories a day').fill('2000');
  await page.getByRole('button', { name: 'Save numbers' }).click();
  await page.getByText(/to go to your 2,000/).waitFor();

  await page.getByRole('link', { name: /Birthday cake/ }).click();
  await page.getByRole('radio', { name: 'Twice' }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('link', { name: /Birthday cake.*700/ }).click();
  await page.getByRole('button', { name: 'Remove it' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('link', { name: /Birthday cake/ }).waitFor();
  assert.deepEqual(faults, []);
});

test('a meal in words, one food from the search, water, exercise and weight', async () => {
  const person = await createPerson();
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/diary`);
  await page.getByRole('link', { name: 'Describe' }).click();
  await page.getByLabel('What did you eat?').fill('2 eggs and a slice of toast');
  await page.getByRole('button', { name: 'Count it' }).click();
  await page.getByRole('button', { name: 'Add 2 foods' }).click();
  await page.getByText('2 foods added').waitFor();

  await page.getByRole('link', { name: 'Search', exact: true }).click();
  await page.getByLabel('Search foods and recipes').fill('banana');
  await page.getByRole('button', { name: 'Add Banana, raw' }).click();
  await page.getByText('Banana, raw added').waitFor();
  const eaten = await rows('food_log', person.id);
  assert.equal(eaten.length, 3);
  assert.ok(eaten.every(({ calories }) => calories > 30 && calories < 250));

  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: /Add 8 oz/ }).click();
  await page.getByRole('button', { name: /Add 8 oz/ }).click();
  await page.getByText('16 oz').waitFor();
  await page.getByRole('button', { name: 'Add exercise' }).click();
  await page.getByRole('radio', { name: 'Walk' }).click();
  await page.getByRole('button', { name: 'Save exercise' }).click();
  await page.getByText('30 min').waitFor();
  await page.getByRole('button', { name: 'Write it down' }).click();
  await page.getByLabel('Weight, lb').fill('150');
  await page.getByRole('button', { name: 'Save measurements' }).click();
  await page
    .getByRole('heading', { name: '150 lb' })
    .or(page.getByText('150 lb'))
    .first()
    .waitFor();
  const [body] = await rows('body_log', person.id);
  assert.equal(body.water_ml, 474);
  assert.ok(Math.abs(body.weight_kg - 68.04) < 0.01);
  assert.deepEqual(faults, []);
});

test('a photo of a meal becomes a list to confirm, and words correct it', async () => {
  const person = await createPerson({ ai_allowed_at: new Date().toISOString() });
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/diary/read?way=photo`);
  const buffer = await page.screenshot({ type: 'jpeg' });
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: /choose a photo/ }).click();
  await (await chooser).setFiles({ name: 'meal.jpg', mimeType: 'image/jpeg', buffer });
  // The butter is only a guess, so it starts unticked.
  await page.getByRole('button', { name: 'Add 2 foods' }).waitFor();
  await page.getByLabel(/Say what to change/).fill('No rice');
  await page.getByRole('button', { name: 'Change it' }).click();
  await page.getByRole('button', { name: 'Add 1 food', exact: true }).click();
  await page.getByText('1 food added').waitFor();
  const [entry] = await rows('food_log', person.id);
  assert.deepEqual([entry.title, entry.is_estimate], ['Grilled chicken', true]);
  assert.ok(entry.calories > 200 && entry.calories < 300);
  assert.deepEqual(faults, []);
});

test('a pasted recipe is checked, saved, and can be deleted', async () => {
  const person = await createPerson();
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/recipes`);
  await page.getByRole('link', { name: 'Add your own' }).click();
  await page
    .getByLabel('Link or recipe')
    .fill(
      "Grandma's rice\nServes 4\nIngredients\n1 cup rice\n2 cups water\n1 tbsp butter\nSteps\n1. Boil the water.\n2. Add the rice and simmer for 18 minutes.\n3. Stir in the butter.",
    );
  await page.getByRole('button', { name: 'Sort it out' }).click();
  await page.getByRole('button', { name: 'Save recipe' }).click();
  await page.getByRole('heading', { name: "Grandma's rice", level: 1 }).waitFor();
  const [recipe] = await rows('recipes', person.id);
  assert.deepEqual([recipe.title, recipe.servings], ["Grandma's rice", 4]);

  await page.getByRole('button', { name: 'Delete this recipe' }).click();
  await page.getByText('Recipe deleted').waitFor();
  assert.equal((await rows('recipes', person.id)).length, 0);
  assert.deepEqual(faults, []);
});

test('a link to this server or to nowhere is refused, and says what to do instead', async () => {
  const person = await createPerson();
  const { page } = await signedIn(person);
  await page.goto(`${APP}/recipes/import`);
  await page.getByLabel('Link or recipe').fill('https://127.0.0.1/recipe');
  await page.getByRole('button', { name: 'Read this link' }).click();
  await page.getByText("That isn't a link to a web page.").waitFor();
  assert.equal((await rows('recipes', person.id)).length, 0);
});

test('a lesson is finished and counted once', async () => {
  const person = await createPerson();
  const { page, faults } = await signedIn(person);
  await page.getByRole('link', { name: /Read it all before you start/ }).click();
  await page.getByRole('radio', { name: 'Once the first ingredients are ready' }).click();
  await page.getByText("That's it").waitFor();
  await page.goto(`${APP}/lessons`);
  await page.getByText(/You've done 1 of 30/).waitFor();
  assert.equal((await rows('lessons_done', person.id)).length, 1);
  assert.deepEqual(faults, []);
});

test('picked foods narrow the recipes, and stores are compared for what is missing', async () => {
  const person = await createPerson();
  const { recipeIds } = await fillKitchen(person.id);
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/recipes`);
  await page.getByRole('checkbox', { name: 'Strawberries' }).click();
  await page.getByRole('link', { name: /French toast/ }).waitFor();
  assert.equal(await page.getByRole('link', { name: /Tomato and pea pasta/ }).count(), 0);

  await page.goto(`${APP}/recipes/${recipeIds[0]}`);
  await page.getByRole('link', { name: 'Compare the cost at stores' }).click();
  await page.getByRole('heading', { name: 'Compare stores' }).waitFor();
  // Nobody wrote down a price for honey and there is no average, so there is no number.
  await page.getByText('No price known, so not counted.').waitFor();
  assert.deepEqual(faults, []);
});

test('a visitor builds a kart and finishes a race', async () => {
  const { page, faults } = await visitor();
  await page.goto(`${APP}/kart`);
  await page.getByRole('radio', { name: /Watermelon/ }).click();
  await page.getByRole('radio', { name: /Cookies/ }).click();
  await page.getByRole('button', { name: 'Race' }).click();
  await page.getByRole('button', { name: /Race again/ }).waitFor({ timeout: 90_000 });
  assert.deepEqual(faults, []);
});

test('someone specializes in a cuisine, sees it in Recipes and lets it go', async () => {
  const person = await createPerson();
  const { page, faults } = await signedIn(person);
  const chosen = async () => (await rows('user_preferences', person.id))[0].favorite_cuisines;
  const before = await chosen();
  await page.goto(`${APP}/cuisines`);
  await page.getByRole('link', { name: /^Thai\./ }).click();
  await page.getByRole('heading', { name: 'Thai', exact: true }).waitFor();
  await page.getByRole('button', { name: /^Specialize in this/ }).click();
  await page.getByText('Thai dishes come first now').waitFor();
  assert.deepEqual(await chosen(), [...before, 'Thai']);

  await page.goto(`${APP}/recipes`);
  await page.getByRole('heading', { name: 'Your cuisines' }).waitFor();
  await page.getByRole('link', { name: /^Thai\./ }).click();
  await page.getByRole('button', { name: /^Your cuisine/ }).click();
  await page.getByText('Thai is off your list').waitFor();
  assert.deepEqual(await chosen(), before);
  assert.deepEqual(faults, []);
});
