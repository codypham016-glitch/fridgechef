import type { Session } from '@supabase/supabase-js';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { queryClient } from '@/services/query-client';
import { getSupabase } from '@/services/supabase/client';

type AuthState =
  { status: 'loading' } | { status: 'signedOut' } | { status: 'signedIn'; session: Session };

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    let userId: string | null = null;
    // Fires once with the stored session, then on every change, including from other tabs.
    const { data } = getSupabase().auth.onAuthStateChange((_event, session) => {
      const nextUserId = session?.user.id ?? null;
      // Never let one account see another account's cached data.
      if (userId && userId !== nextUserId) queryClient.clear();
      userId = nextUserId;
      setState(session ? { status: 'signedIn', session } : { status: 'signedOut' });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return <AuthContext value={state}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  const state = use(AuthContext);
  if (!state) throw new Error('useAuth must be used inside AuthProvider');
  return state;
}
