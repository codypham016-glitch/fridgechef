import assert from 'node:assert/strict';
import { test } from 'node:test';

import { APP, useBrowser, visitor } from './browser.mjs';
import { brand } from './brand.mjs';

useBrowser();

const heading = (page, name) => page.getByRole('heading', { name, level: 1 });

test('a visitor watches the tour, pauses it, looks around and skips it', async () => {
  const { page, faults } = await visitor();
  await page.goto(APP);
  await page.getByRole('link', { name: 'Watch the tour' }).click();
  await heading(page, `Meet ${brand.name}`).waitFor();
  // It moves on by itself.
  await heading(page, 'Put your food in').waitFor();

  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Next chapter' }).click();
  await heading(page, 'See what to use first').waitFor();
  await page.getByRole('button', { name: 'Previous chapter' }).click();
  await heading(page, 'Put your food in').waitFor();
  await page.keyboard.press('ArrowRight');
  await heading(page, 'See what to use first').waitFor();

  await page.getByRole('button', { name: 'Skip tour' }).click();
  await page.getByRole('link', { name: 'Create a free account' }).first().waitFor();
  assert.deepEqual(faults, []);
});

test('the tour ends with a way to start, and can be watched again', async () => {
  const { page, faults } = await visitor();
  await page.goto(`${APP}/tour`);
  await page.getByRole('button', { name: '12. Start' }).click();
  await page.getByRole('button', { name: 'Watch again' }).click();
  await heading(page, `Meet ${brand.name}`).waitFor();
  await page.getByRole('button', { name: '12. Start' }).click();
  await page.getByRole('button', { name: 'Create a free account' }).click();
  await page.getByLabel('Your name').waitFor();
  assert.deepEqual(faults, []);
});

test('with less motion, the tour waits for a press and shows finished pictures', async () => {
  const { page } = await visitor({ reducedMotion: 'reduce' });
  await page.goto(`${APP}/tour`);
  await page.getByRole('button', { name: 'Play' }).waitFor();
  await page.getByRole('button', { name: 'Next chapter' }).click();
  await page.getByText('Eggs, milk, spinach').waitFor();
  await page.getByRole('button', { name: 'Play' }).waitFor();
});
