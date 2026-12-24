// Starts a browser for a test file and signs people in the way they do it themselves.
import { after, before } from 'node:test';
import { chromium } from 'playwright';

import { PASSWORD } from './support.mjs';

export const APP = process.env.APP_URL ?? 'http://localhost:8081';

let browser;

/** Call once at the top of a test file. */
export function useBrowser() {
  before(async () => {
    browser = await chromium.launch();
  });
  after(() => browser?.close());
}

/**
 * A new visitor with an empty browser, at phone size. `faults` collects what should never happen:
 * uncaught errors, and anything the site's security policy blocked.
 */
export async function visitor(options = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
  context.setDefaultTimeout(10_000);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (error) => faults.push(error.message));
  page.on('console', (message) => {
    if (/Content.Security.Policy/i.test(message.text())) faults.push(message.text());
  });
  return { context, page, faults };
}

export async function signIn(page, email, password = PASSWORD) {
  await page.goto(`${APP}/login`);
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

export async function signedIn(person, options) {
  const visit = await visitor(options);
  await signIn(visit.page, person.email);
  await visit.page.getByRole('link', { name: 'Kitchen' }).first().waitFor();
  return visit;
}
