import assert from 'node:assert/strict';
import { test } from 'node:test';

import { APP, signedIn, useBrowser } from './browser.mjs';
import { admin, createPerson } from './support.mjs';

useBrowser();

const one = async (table, userId) => {
  const { data, error } = await admin.from(table).select('*').eq('user_id', userId);
  if (error) throw new Error(error.message);
  return data[0];
};

test('a round is played, saved, and shown on the leaderboard after joining', async () => {
  const person = await createPerson({ name: 'Secret Name' });
  const { page, faults } = await signedIn(person);
  await page.getByRole('link', { name: /Play Fridge Catch/ }).click();
  await page.getByRole('heading', { name: 'Fridge Catch', level: 1 }).waitFor();
  await page
    .getByText('The first place is free')
    .or(page.getByText(/points|\d+/).first())
    .waitFor();
  await page.getByRole('button', { name: 'Play', exact: true }).click();

  // Pausing stops the clock, and playing on counts down again.
  await page.getByText('Slide your finger to move').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('heading', { name: 'Paused' }).waitFor();
  await page.getByRole('button', { name: 'Keep playing' }).click();

  // Sweeping from side to side always catches something in half a minute.
  const over = page.getByRole('heading', { name: /\d+ points/ });
  for (let side = 0; !(await over.isVisible()); side = 1 - side) {
    const key = side ? 'ArrowLeft' : 'ArrowRight';
    await page.keyboard.down(key);
    await page.waitForTimeout(450);
    await page.keyboard.up(key);
  }
  await page.getByText('Score saved').waitFor();
  const shown = Number((await over.textContent()).match(/\d+/)[0]);
  assert.ok(shown > 0);
  assert.equal((await one('game_scores', person.id)).score, shown);

  const { nickname } = await one('game_profiles', person.id);
  assert.ok(!nickname.includes('Secret'));
  await page.getByRole('button', { name: 'Join the leaderboard' }).click();
  await page.getByText(/Number \d+ on this week's leaderboard/).waitFor();
  await page.getByRole('button', { name: 'Done' }).click();
  const board = page.getByRole('list', { name: "This week's top chefs" });
  await board.getByText(nickname).waitFor();
  assert.equal(await board.getByText('Secret Name').count(), 0);

  await page.getByRole('button', { name: 'Leave the leaderboard' }).click();
  await board.getByText(nickname).waitFor({ state: 'detached' });
  assert.deepEqual(faults, []);
});

test('gifts open without playing, one a day, and an outfit is worn on Home', async () => {
  const person = await createPerson();
  const { page, faults } = await signedIn(person);
  await page.goto(`${APP}/games`);
  await page.getByRole('button', { name: 'Open gift' }).click();
  await page.getByRole('heading', { name: 'String lights' }).waitFor();
  await page.getByRole('button', { name: 'Close' }).click();
  assert.equal(await page.getByRole('button', { name: 'Open gift' }).count(), 0);

  // The next day.
  await admin.from('game_profiles').update({ last_gift_on: '2026-12-01' }).eq('user_id', person.id);
  await page.reload();
  await page.getByRole('button', { name: 'Open gift' }).click();
  await page.getByRole('heading', { name: 'Earmuffs' }).waitFor();
  await page.getByRole('button', { name: 'Wear it' }).click();
  await page.getByRole('button', { name: 'Wearing it' }).waitFor();
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('radio', { name: 'Earmuffs', checked: true }).waitFor();
  await page.getByRole('radio', { name: 'Winter knits' }).click();
  await page.getByRole('radio', { name: 'Winter knits', checked: true }).waitFor();
  assert.deepEqual(faults, []);
});

test('without a connection the game can still be played for fun', async () => {
  const person = await createPerson();
  const { page, context } = await signedIn(person);
  await context.route('**/rpc/start_game', (route) => route.abort());
  await page.goto(`${APP}/games/play`);
  await page.getByRole('heading', { name: /\d+ points/ }).waitFor({ timeout: 45_000 });
  await page.getByText('this one was just for fun').waitFor();
  await page.getByRole('button', { name: 'Play again' }).click();
  await page.getByText('Slide your finger to move').waitFor();
});
