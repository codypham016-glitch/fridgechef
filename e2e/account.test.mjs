import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';

import { APP, signedIn, signIn, useBrowser, visitor } from './browser.mjs';
import { brand } from './brand.mjs';
import { admin, createPerson, fillKitchen, PASSWORD, readEmail } from './support.mjs';

useBrowser();

test('someone signs up, confirms their email and sets up their kitchen', async () => {
  const { page, faults } = await visitor();
  const email = `new-${randomUUID().slice(0, 8)}@example.test`;
  await page.goto(APP);
  await page.getByRole('link', { name: 'Create a free account' }).first().click();
  await page.getByLabel('Your name').fill('Sam');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByRole('heading', { name: 'Check your email' }).waitFor();

  await page.goto(await readEmail(email, 'Confirm'));
  await page.getByRole('heading', { name: 'Who are you cooking for?' }).waitFor();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { name: "Anything you can't eat?" }).waitFor();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { name: "What's your kitchen like?" }).waitFor();
  await page.getByRole('checkbox', { name: 'Air fryer' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Finish setup' }).click();
  await page.getByText('Your kitchen is ready').waitFor();
  await page.getByRole('link', { name: 'Kitchen' }).first().waitFor();
  assert.deepEqual(faults, []);
});

test('someone who already has an account is told so, not to wait for an email', async () => {
  const person = await createPerson();
  const { page } = await visitor();
  await page.goto(`${APP}/signup`);
  await page.getByLabel('Your name').fill('Sam');
  await page.getByLabel('Email', { exact: true }).fill(person.email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByText('There is already an account with this email.').waitFor();
});

test('Google sign-in shows only when it is on, and starts and fails cleanly', async () => {
  const { page, faults } = await visitor();
  const google = page.getByRole('button', { name: 'Continue with Google' });
  const settings = page.waitForResponse('**/auth/v1/settings');
  await page.goto(`${APP}/login`);
  await settings;
  await page.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
  assert.equal(await google.count(), 0);

  await page.route('**/auth/v1/settings', (route) =>
    route.fulfill({ json: { external: { google: true } } }),
  );
  let asked;
  // Stands in for someone who presses Cancel at Google.
  await page.route('**/auth/v1/authorize?**', (route) => {
    asked = new URL(route.request().url()).searchParams;
    return route.fulfill({
      status: 302,
      headers: { location: `${asked.get('redirect_to')}?error=access_denied` },
    });
  });
  for (const path of ['login', 'signup']) {
    await page.goto(`${APP}/${path}`);
    await google.click();
    await page.getByRole('heading', { name: "That didn't work" }).waitFor();
    assert.equal(asked.get('provider'), 'google');
    assert.equal(asked.get('redirect_to'), `${APP}/auth/callback`);
    assert.ok(asked.get('code_challenge'));
  }
  assert.deepEqual(faults, []);
});

test('a forgotten password is replaced through the email', async () => {
  const person = await createPerson();
  const { page } = await visitor();
  await page.goto(`${APP}/forgot-password`);
  await page.getByLabel('Email', { exact: true }).fill(person.email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await page.goto(await readEmail(person.email, 'eset'));
  await page.getByLabel('New password').fill('different456');
  await page.getByRole('button', { name: 'Save password' }).click();
  await page.getByRole('link', { name: 'Kitchen' }).first().waitFor();

  const later = await visitor();
  await signIn(later.page, person.email, PASSWORD);
  await later.page.getByRole('alert').first().waitFor();
  await signIn(later.page, person.email, 'different456');
  await later.page.getByRole('link', { name: 'Kitchen' }).first().waitFor();
});

test('signing out closes the app and clears the device', async () => {
  const person = await createPerson();
  await fillKitchen(person.id);
  const { page } = await signedIn(person);
  await page.getByText('Eat me first').first().waitFor();
  await page.waitForFunction(() =>
    Object.keys(localStorage).some((key) => key.startsWith('cache:')),
  );
  await page.goto(`${APP}/profile`);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.waitForFunction(
    () => !Object.keys(localStorage).some((key) => /^(cache|draft):|session/.test(key)),
  );
  await page.goto(`${APP}/kitchen`);
  await page.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
});

test('an account is deleted from the website, with everything in it', async () => {
  const person = await createPerson();
  await fillKitchen(person.id);
  const { page } = await visitor();
  await page.goto(`${APP}/delete-account`);
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await page.getByLabel('Email', { exact: true }).fill(person.email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.getByRole('link', { name: 'Kitchen' }).first().waitFor();
  await page.goto(`${APP}/settings/delete-account`);
  await page.getByLabel('Type your email to confirm').fill(person.email);
  await page.getByRole('button', { name: 'Delete account' }).click();
  await page.waitForURL((url) => !url.pathname.startsWith('/settings'));

  const { data } = await admin.auth.admin.getUserById(person.id);
  assert.equal(data.user, null);
  for (const table of ['profiles', 'user_preferences']) {
    const column = table === 'profiles' ? 'id' : 'user_id';
    const { count } = await admin
      .from(table)
      .select('*', { count: 'exact', head: true })
      .eq(column, person.id);
    assert.equal(count, 0, table);
  }
  for (const table of [
    'ingredients',
    'recipes',
    'planned_meals',
    'shopping_items',
    'price_notes',
    'food_log',
    'lessons_done',
  ]) {
    const { count } = await admin
      .from(table)
      .select('*', { count: 'exact', head: true })
      .eq('user_id', person.id);
    assert.equal(count, 0, table);
  }
});

test('public pages open without an account and link to each other', async () => {
  const { page, faults } = await visitor({ viewport: { width: 320, height: 640 } });
  await page.goto(APP);
  for (const [link, title] of [
    ['Privacy', 'Privacy policy'],
    ['Terms', 'Terms of use'],
    ['Support', 'Support'],
    ['Delete an account', `Delete your ${brand.name} account`],
  ]) {
    await page.getByRole('link', { name: link, exact: true }).last().click();
    await page.getByRole('heading', { name: title, exact: true }).waitFor();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert.ok(overflow <= 0, `${title} is wider than the screen`);
  }
  assert.deepEqual(faults, []);
});

test('two devices of one person show the same kitchen', async () => {
  const person = await createPerson();
  const [phone, laptop] = await Promise.all([
    signedIn(person),
    signedIn(person, { viewport: { width: 1280, height: 800 } }),
  ]);
  await phone.page.goto(`${APP}/ingredients/new`);
  await phone.page.getByLabel('Name').fill('Leeks');
  await phone.page.getByRole('button', { name: 'Add ingredient' }).click();
  await phone.page.getByText('Leeks').first().waitFor();
  await laptop.page.goto(`${APP}/kitchen`);
  await laptop.page.getByText('Leeks').first().waitFor();
});
