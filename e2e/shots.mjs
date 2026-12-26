// Pictures of the main screens with sample data.
// Usage: node e2e/shots.mjs <folder> [width] [height] [scale]
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { createPerson, fillKitchen, PASSWORD } from './support.mjs';

const [folder, width = 390, height = 844, scale = 2] = process.argv.slice(2);
const base = process.env.APP_URL ?? 'http://localhost:8081';
mkdirSync(folder, { recursive: true });

const person = await createPerson({
  allergies: ['Peanuts'],
  food_goals: ['more_fiber', 'active'],
});
const { recipeIds } = await fillKitchen(person.id);
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: Number(width), height: Number(height) },
  deviceScaleFactor: Number(scale),
  hasTouch: Number(width) < 1100,
});
const page = await context.newPage();
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 300)));
await page.goto(`${base}/login`);
await page.getByLabel('Email').fill(person.email);
await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByText('Eat me first').first().waitFor();

const screens = [
  ['home', '/'],
  ['kitchen', '/kitchen'],
  ['add-anything', '/add'],
  ['check', '/check'],
  ['recipes', '/recipes'],
  ['recipe', `/recipes/${recipeIds[0]}`],
  ['week', '/recipes?section=week'],
  ['nutrition', '/nutrition'],
  ['shopping', '/shopping'],
  ['cooking', `/cooking/${recipeIds[0]}`],
  ['add', '/ingredients/new'],
  ['profile', '/profile'],
  ['diary', '/diary'],
  ['eaten', '/diary/add'],
  ['lessons', '/lessons'],
  ['lesson', '/lessons/read-the-recipe'],
  ['import', '/recipes/import'],
  ['compare', `/shopping/compare?recipe=${recipeIds[0]}`],
  ['games', '/games'],
  ['kart', '/kart'],
];
for (const [name, path] of screens) {
  await page.goto(base + path);
  await page.waitForLoadState('networkidle');
  if (name === 'cooking') {
    await page.getByRole('button', { name: 'Start cooking' }).click();
    await page.getByRole('button', { name: /Next/ }).click();
  }
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${folder}/${name}.png` });
}
await browser.close();
