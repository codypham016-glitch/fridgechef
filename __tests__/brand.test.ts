import { brand } from '@/constants/brand';

// The app's own code has no Node types.
const { readFileSync } = jest.requireActual<{
  readFileSync: (path: string, encoding: 'utf8') => string;
}>('fs');

it.each([
  'README.md',
  'docs/STORES.md',
  'public/index.html',
  'supabase/config.jsonc',
  'supabase/templates/confirmation.html',
  'supabase/templates/email_change.html',
  'supabase/templates/recovery.html',
])('%s has the name from constants/brand.json', (file) => {
  expect(readFileSync(file, 'utf8')).toContain(brand.name);
});
