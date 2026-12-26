// The app's name, for tests that look for it on a page.
import { readFileSync } from 'node:fs';

export const brand = JSON.parse(
  readFileSync(new URL('../constants/brand.json', import.meta.url), 'utf8'),
);
