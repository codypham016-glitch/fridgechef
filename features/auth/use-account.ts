import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchAccount, saveAccount, savePreferences, type Account } from '@/services/account';

import { useAuth } from './auth-provider';

const accountKey = (userId: string | undefined) => ['account', userId] as const;

export function useUserId(): string | undefined {
  const auth = useAuth();
  return auth.status === 'signedIn' ? auth.session.user.id : undefined;
}

export function useAccountQuery() {
  const userId = useUserId();
  return useQuery({
    queryKey: accountKey(userId),
    queryFn: () => fetchAccount(userId!),
    enabled: Boolean(userId),
  });
}

/** The signed-in user's account. Only for screens behind the account guard. */
export function useAccount(): Account & { email: string } {
  const auth = useAuth();
  const { data } = useAccountQuery();
  if (auth.status !== 'signedIn' || !data) {
    throw new Error('useAccount must be used on a screen that requires an account');
  }
  return { ...data, email: auth.session.user.email ?? '' };
}

function useAccountMutation<Changes>(save: (userId: string, changes: Changes) => Promise<void>) {
  const userId = useUserId();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (changes: Changes) => save(userId!, changes),
    onSuccess: () => client.invalidateQueries({ queryKey: accountKey(userId) }),
  });
}

export const useSaveAccount = () => useAccountMutation(saveAccount);
export const useSavePreferences = () => useAccountMutation(savePreferences);

export type AccountStatus = 'loading' | 'signedOut' | 'unavailable' | 'onboarding' | 'ready';

/** Decides which part of the app a person can see. */
export function useAccountStatus(): AccountStatus {
  const auth = useAuth();
  const account = useAccountQuery();
  if (auth.status !== 'signedIn') return auth.status;
  if (account.data) return account.data.profile.onboarded_at ? 'ready' : 'onboarding';
  // Paused means there is no connection, so waiting would never end.
  return account.isError || account.isPaused ? 'unavailable' : 'loading';
}
