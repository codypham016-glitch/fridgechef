// Expo inlines EXPO_PUBLIC_* only when written out in full, so no dynamic lookups here.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

export const siteUrl = process.env.EXPO_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '') || undefined;

export const missingEnv = [
  !url && 'EXPO_PUBLIC_SUPABASE_URL',
  !anonKey && 'EXPO_PUBLIC_SUPABASE_ANON_KEY',
].filter((name): name is string => Boolean(name));

export const supabaseEnv = url && anonKey ? { url, anonKey } : null;
