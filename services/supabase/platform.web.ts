import type { SupabaseClient } from '@supabase/supabase-js';

/** Undefined means supabase-js uses localStorage and syncs sessions between tabs. */
export const sessionStorage = undefined;
export const readSessionStorage = async (key: string) => localStorage.getItem(key);

/** supabase-js already follows tab visibility in browsers. */
export function bindAutoRefresh(_client: SupabaseClient<any>) {}
