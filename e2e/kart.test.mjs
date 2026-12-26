import assert from 'node:assert/strict';
import { test } from 'node:test';

import { APP, useBrowser, visitor } from './browser.mjs';

useBrowser();

test('a visitor races on a track, and the run is remembered on the device', async () => {
  const { page, faults } = await visitor();
  await page.goto(`${APP}/kart`);
  await page.getByRole('radio', { name: /^Freezer run/ }).click();
  await page.getByRole('button', { name: 'Race', exact: true }).click();

  await page.getByText('Tap a lane to go there').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('heading', { name: 'Paused' }).waitFor();
  await page.getByRole('button', { name: 'Keep racing' }).click();
  await page.getByRole('button', { name: 'Turn sound off' }).click();
  await page.getByRole('button', { name: 'Turn sound on' }).waitFor();

  // One press is one boost.
  await page.getByText('Tap a lane to go there').waitFor({ state: 'detached' });
  await page.getByRole('button', { name: 'Boost, 1 left' }).click();
  await page.getByRole('button', { name: 'Boost, 0 left' }).waitFor();

  await page.getByRole('button', { name: 'Race again' }).waitFor({ timeout: 70_000 });
  const ended = page.getByRole('list', { name: 'How it ended' });
  assert.equal(await ended.getByRole('listitem').count(), 5);
  await page.getByText('Next time you race your own ghost here').waitFor();

  await page.reload();
  await page.getByRole('radio', { name: /^Freezer run.*best time [\d.]+ s/ }).waitFor();
  assert.deepEqual(faults, []);
});
