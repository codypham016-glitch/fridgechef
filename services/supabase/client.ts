import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database';

import { supabaseEnv } from './env';
import { bindAutoRefresh, sessionStorage } from './platform';

function create(): SupabaseClient<Database> | null {
  if (!supabaseEnv) return null;
  const client = createClient<Database>(supabaseEnv.url, supabaseEnv.anonKey, {
    auth: {
      storage: sessionStorage,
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
