import type { Session } from '@supabase/supabase-js';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { clearDevice, openCache } from '@/services/offline-cache';
import { queryClient } from '@/services/query-client';
import { getSupabase, readStoredSession } from '@/services/supabase/client';

type AuthState =
  { status: 'loading' } | { status: 'signedOut' } | { status: 'signedIn'; session: Session };

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });

  useEffect(() => {
    let userId: string | null = null;
    let latest: Session | null = null;
    let ready = false;
    let closeCache: (() => void) | null = null;

    function show(session: Session | null) {
      const nextUserId = session?.user.id ?? null;
      latest = session;
      if (session && nextUserId === userId) {
        // While the device's copy is being read, the newest session waits in `latest`.
        if (ready) setState({ status: 'signedIn', session });
        return;
      }
      // Never let one account see another account's cached data.
      if (userId) queryClient.clear();
      closeCache?.();
      closeCache = null;
      userId = nextUserId;
      ready = false;
      if (!nextUserId) {
        clearDevice();
        setState({ status: 'signedOut' });
        return;
      }
      openCache(nextUserId).then((close) => {
        if (userId !== nextUserId || !latest) return close();
        closeCache = close;
        ready = true;
        setState({ status: 'signedIn', session: latest });
        queryClient.resumePausedMutations().catch(() => {});
      });
    }

    // Fires once with the stored session, then on every change, including from other tabs.
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
      if (event !== 'INITIAL_SESSION' || session) return show(session);
      // Opened without a connection, perhaps: then the last session still counts.
      readStoredSession().then((stored) => {
        if (!userId) show(stored);
      });
    });
    return () => {
      data.subscription.unsubscribe();
      closeCache?.();
    };
  }, []);

  return <AuthContext value={state}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  const state = use(AuthContext);
  if (!state) throw new Error('useAuth must be used inside AuthProvider');
  return state;
}
