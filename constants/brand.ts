import brandFile from './brand.json';

/**
 * The product's name and one-liners. Change them in brand.json and everything people see follows: the
 * app, the website, the legal pages, the installed app's name and the emails in supabase/templates
 * (`node scripts/apply-brand.mjs`). The logo writes the name itself, so it needs no new picture.
 */
export const brand: Readonly<Record<'name' | 'tagline' | 'description', string>> = brandFile;
