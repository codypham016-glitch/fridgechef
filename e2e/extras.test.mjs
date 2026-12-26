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
  await page.getByRole('link', { name: /Add what I ate/ }).click();
  await page.getByRole('radio', { name: 'Something else' }).click();
  await page.getByLabel('What was it?').fill('Birthday cake');
  await page.getByLabel('Calories', { exact: true }).fill('350');
  await page.getByRole('button', { name: /^Add/ }).last().click();
  await page.getByText('Birthday cake added').waitFor();

  await page.goto(`${APP}/recipes/${recipeIds[0]}`);
  await page.getByRole('link', { name: 'I ate this' }).click();
  await page.getByRole('button', { name: /^Add/ }).last().click();
  await page.getByRole('button', { name: 'See the day' }).click();
  await page.getByRole('heading', { name: 'What I ate' }).waitFor();
  const eaten = await rows('food_log', person.id);
  assert.equal(eaten.length, 2);
  assert.ok(eaten.every(({ calories }) => calories > 0));

  await page.getByRole('button', { name: /My daily number/ }).click();
  await page.getByLabel('Calories a day').fill('2000');
  await page.getByRole('button', { name: 'Save number' }).click();
  await page.getByText(/to go to your 2,000/).waitFor();

  await page.getByRole('button', { name: 'Remove Birthday cake' }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('button', { name: 'Remove Birthday cake' }).waitFor();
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
  await page.getByRole('link', { name: /Oatmeal with berries/ }).waitFor();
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
