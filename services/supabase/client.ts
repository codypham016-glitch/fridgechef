import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database';

import { supabaseEnv } from './env';
import { bindAutoRefresh, readSessionStorage, sessionStorage } from './platform';

const SESSION_KEY = 'fridgechef-session';

function create(): SupabaseClient<Database> | null {
  if (!supabaseEnv) return null;
  const client = createClient<Database>(supabaseEnv.url, supabaseEnv.anonKey, {
    auth: {
      storage: sessionStorage,
      storageKey: SESSION_KEY,
      persistSession: true,
      autoRefreshToken: true,
      // app/auth/callback.tsx handles email links the same way on every platform.
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
    // React Query owns retries. With both on, errors take many seconds to appear.
    db: { retry: false },
  });
  bindAutoRefresh(client);
  return client;
}

const client = create();

/**
 * The shared client. The root layout shows a setup screen when configuration is missing,
 * so nothing that calls this is ever mounted without it.
 */
export function getSupabase(): SupabaseClient<Database> {
  if (!client) throw new Error('Supabase is not configured. See .env.example.');
  return client;
}

/**
 * The session as it was last saved, even when it has expired. supabase-js reports no session when
 * the app opens without a connection and the session needs renewing, but nobody signed out. When
 * the server ends a session, supabase-js removes it from storage as well.
 */
export async function readStoredSession(): Promise<Session | null> {
  try {
    const session = JSON.parse((await readSessionStorage(SESSION_KEY)) ?? 'null') as Session | null;
    return session?.user?.id && session.refresh_token ? session : null;
  } catch {
    return null;
  }
}
