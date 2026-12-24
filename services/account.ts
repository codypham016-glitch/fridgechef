import type { Database } from '@/types/database';

import { getSupabase } from './supabase/client';

type Tables = Database['public']['Tables'];
export type Profile = Tables['profiles']['Row'];
export type Preferences = Tables['user_preferences']['Row'];
export type Account = { profile: Profile; preferences: Preferences };

export async function fetchAccount(userId: string): Promise<Account> {
  const supabase = getSupabase();
  const [profile, preferences] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).single(),
    supabase.from('user_preferences').select('*').eq('user_id', userId).single(),
  ]);
  if (profile.error) throw profile.error;
  if (preferences.error) throw preferences.error;
  return { profile: profile.data, preferences: preferences.data };
}

export async function savePreferences(
  userId: string,
  changes: Tables['user_preferences']['Update'],
): Promise<void> {
  const { error } = await getSupabase()
    .from('user_preferences')
    .update(changes)
    .eq('user_id', userId);
  if (error) throw error;
}

/**
 * Saves preferences, then the profile. Onboarding completes only through the profile
 * write, so a failure part-way leaves the user in onboarding, free to try again.
 */
export async function saveAccount(
  userId: string,
  changes: {
    profile: Tables['profiles']['Update'];
    preferences: Tables['user_preferences']['Update'];
  },
): Promise<void> {
  await savePreferences(userId, changes.preferences);
  const { error } = await getSupabase().from('profiles').update(changes.profile).eq('id', userId);
  if (error) throw error;
}
