import { brand } from '@/constants/brand';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { AuthLayout } from '@/components/account/auth-layout';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { LaunchScreen } from '@/components/common/launch-screen';
import { openEmailLink, parseEmailLink } from '@/services/auth';

/** Where links in confirmation and password emails land, on web and in the app. Google too. */
export default function AuthCallbackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [link] = useState(() => parseEmailLink(params));
  const [failed, setFailed] = useState(link === null || link.kind === 'error');
  const [halfway, setHalfway] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // Links work once, so never open the same one twice.
    if (started.current || link === null || link.kind === 'error') return;
    started.current = true;
    openEmailLink(link).then(
      (next) =>
        next === 'other-email'
          ? setHalfway(true)
          : router.replace(next === 'reset-password' ? '/reset-password' : '/'),
      () => setFailed(true),
    );
  }, [link, router]);

  if (halfway) {
    return (
      <AuthLayout title="One more link">
        <AppText>
          This address is confirmed. Now open the link we sent to your other address, and your email
          changes.
        </AppText>
        <Button label={`Go to ${brand.name}`} href="/" replace />
      </AuthLayout>
    );
  }
  if (!failed) return <LaunchScreen />;
  return (
    <AuthLayout title="That didn't work">
      <AppText>
        If it came by email, it may have expired or been used already. If you were confirming your
        email or using Google, try signing in.
      </AppText>
      <Button label="Go to sign in" href="/login" replace />
      <Button
        variant="secondary"
        label="Send a new password link"
        href="/forgot-password"
        replace
      />
    </AuthLayout>
  );
}
