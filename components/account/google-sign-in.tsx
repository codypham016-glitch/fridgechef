import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { MINIMUM_AGE } from '@/constants/company';
import { spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { isGoogleSignInOn, signInWithGoogle } from '@/services/auth';

/** Shown only where Google sign-in works: on the website, once it is switched on in Supabase. */
export function GoogleSignIn() {
  const [available, setAvailable] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;
    void isGoogleSignInOn().then((on) => {
      if (current) setAvailable(on);
    });
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    // The browser can bring this page back as it was left, still loading.
    const reset = (event: PageTransitionEvent) => event.persisted && setLeaving(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, [leaving]);

  async function start() {
    setLeaving(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (cause) {
      setError(authErrorMessage(cause));
      setLeaving(false);
    }
  }

  if (!available) return null;
  return (
    <View style={styles.group}>
      <Button
        variant="secondary"
        label="Continue with Google"
        icon={<GoogleMark />}
        loading={leaving}
        loadingLabel="Opening Google"
        onPress={start}
      />
      {error && <ErrorNote>{error}</ErrorNote>}
      <AppText variant="fine">
        If you are new, this creates your account. You agree to the terms and confirm that you are
        at least {MINIMUM_AGE} years old.
      </AppText>
    </View>
  );
}

/** Google's own mark, in its own colors, as its rules for sign-in buttons ask. */
function GoogleMark() {
  return (
    <Svg width={20} height={20} viewBox="0 0 48 48" aria-hidden>
      <Path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <Path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <Path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <Path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({ group: { gap: spacing.md } });
