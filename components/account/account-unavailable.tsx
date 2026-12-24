import { AuthLayout } from '@/components/account/auth-layout';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { useAccountQuery } from '@/features/auth/use-account';
import { signOut } from '@/services/auth';

/** Signed in, but the profile could not be loaded, so the app cannot open yet. */
export function AccountUnavailable() {
  const account = useAccountQuery();
  return (
    <AuthLayout title="We couldn't open your kitchen">
      <ErrorState
        message="You're signed in, but we couldn't reach your account. Check your connection and try again."
        onRetry={() => account.refetch()}
        retrying={account.isFetching}
      />
      <Button variant="quiet" label="Sign out" onPress={signOut} />
    </AuthLayout>
  );
}
