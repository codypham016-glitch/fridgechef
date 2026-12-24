import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2.121.0';

import { HttpError } from './http.ts';

export type { SupabaseClient };

function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/** Bypasses RLS. Use only after requireUser, and only for that user's own data. */
export function createAdminClient(): SupabaseClient {
  return createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Verifies the caller's token with the Auth server and returns the user behind it. */
export async function requireUser(request: Request, admin: SupabaseClient): Promise<User> {
  const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) throw new HttpError(401, 'unauthorized', 'Sign in to continue.');
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, 'unauthorized', 'Sign in to continue.');
  return data.user;
}
