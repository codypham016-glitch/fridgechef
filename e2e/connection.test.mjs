import assert from 'node:assert/strict';
import { test } from 'node:test';

import { APP, signedIn, useBrowser } from './browser.mjs';
import { admin, createPerson, fillKitchen, SUPABASE_URL } from './support.mjs';

useBrowser();

const backend = `${SUPABASE_URL}/**`;
const savedCopy = (text) =>
  Object.entries(localStorage).some(
    ([key, value]) => key.startsWith('cache:') && value.includes(text),
  );

test('without a connection the list still works, and catches up later', async () => {
  const person = await createPerson();
  await fillKitchen(person.id);
  const { page, context } = await signedIn(person);
  await page.goto(`${APP}/shopping`);
  const honey = page.getByRole('checkbox', { name: /honey/i });
  await honey.waitFor();

  await context.setOffline(true);
  await page.getByText("You're offline").first().waitFor();
  await honey.click();
  await page.waitForFunction(
    () => document.querySelector('[role=checkbox][aria-checked=true]') !== null,
  );
  await context.setOffline(false);
  await page.getByText("You're offline").first().waitFor({ state: 'hidden' });

  for (let attempt = 0; ; attempt++) {
    const { data } = await admin
      .from('shopping_items')
      .select('is_purchased')
      .eq('user_id', person.id)
      .eq('ingredient_name', 'Honey')
      .single();
    if (data.is_purchased) break;
    assert.ok(attempt < 40, 'the change never arrived');
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
});

test('the app restarts while the server is down, even with an expired session', async () => {
  const person = await createPerson();
  await fillKitchen(person.id);
  const { page, context } = await signedIn(person);
  await page.goto(`${APP}/kitchen`);
  await page.getByText('Spinach').first().waitFor();
  await page.waitForFunction(savedCopy, 'Spinach');
  await context.route(backend, (route) => route.abort());
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find((name) => name.includes('fridgechef-session'));
    const session = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...session, expires_at: 1 }));
  });
  await page.reload();
  await page.getByText('Spinach').first().waitFor({ timeout: 20_000 });
});

test('a slow server shows that something is loading, and a failure can be tried again', async () => {
  const person = await createPerson();
  await fillKitchen(person.id);
  const { page, context } = await signedIn(person);
  await page.getByText('Eat me first').first().waitFor();
  await page.evaluate(() =>
    Object.keys(localStorage)
      .filter((key) => key.startsWith('cache:'))
      .forEach((key) => localStorage.removeItem(key)),
  );
  let down = true;
  await context.route('**/rest/v1/shopping_items*', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await (down ? route.fulfill({ status: 500, json: { message: 'down' } }) : route.fallback());
  });
  await page.goto(`${APP}/shopping`);
  await page
    .getByLabel(/loading/i)
    .first()
    .waitFor();
  const retry = page.getByRole('button', { name: /try again/i });
  await retry.waitFor({ timeout: 30_000 });
  down = false;
  await retry.click();
  await page.getByRole('checkbox', { name: /honey/i }).waitFor();
});

test('unfinished input is still there after the app closes', async () => {
  const person = await createPerson();
  const { page } = await signedIn(person);
  await page.goto(`${APP}/ingredients/new`);
  await page.getByLabel('Name').fill('Half a cab');
  await page.waitForFunction(() =>
    localStorage.getItem('draft:ingredient')?.includes('Half a cab'),
  );
  await page.reload();
  await page.getByText('Here is what you were writing last time.').waitFor();
  assert.equal(await page.getByLabel('Name').inputValue(), 'Half a cab');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.waitForFunction(() => localStorage.getItem('draft:ingredient') === null);
});
