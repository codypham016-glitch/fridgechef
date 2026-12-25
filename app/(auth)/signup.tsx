import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthLayout } from '@/components/account/auth-layout';
import { GoogleSignIn } from '@/components/account/google-sign-in';
import { ResendConfirmation } from '@/components/account/resend-confirmation';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { TextField } from '@/components/common/text-field';
import { MINIMUM_AGE } from '@/constants/company';
import { spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { signUpSchema } from '@/features/auth/schemas';
import { useForm } from '@/hooks/use-form';
import { signUp } from '@/services/auth';

export default function SignUpScreen() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm({
    schema: signUpSchema,
    initial: { fullName: '', email: '', password: '' },
    describeError: authErrorMessage,
    onSubmit: async (values) => {
      await signUp(values);
      setSentTo(values.email);
    },
  });

  if (sentTo) {
    return (
      <AuthLayout title="Check your email">
        <AppText>{`Open the link we sent to ${sentTo} to finish creating your account.`}</AppText>
        <ResendConfirmation email={sentTo} />
        <Button variant="text" label="Back to sign in" href="/login" replace />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your account">
      <View style={styles.fields}>
        <TextField
          label="Your name"
          hint="Optional. It is only used to greet you."
          autoComplete="name"
          value={form.values.fullName}
          onChangeText={(value) => form.set('fullName', value)}
          error={form.errors.fullName}
          onSubmitEditing={form.submit}
        />
        <TextField
          label="Email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          value={form.values.email}
          onChangeText={(value) => form.set('email', value)}
          error={form.errors.email}
          onSubmitEditing={form.submit}
        />
        <TextField
          label="Password"
          hint="At least 8 characters, with a letter and a number."
          password
          autoComplete="new-password"
          value={form.values.password}
          onChangeText={(value) => form.set('password', value)}
          error={form.errors.password}
          onSubmitEditing={form.submit}
        />
        {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
        <AppText variant="fine">
          By creating an account you agree to the terms, and confirm that you are at least{' '}
          {MINIMUM_AGE} years old. The privacy policy says what happens to your data.
        </AppText>
        <Button
          label="Create account"
          loading={form.submitting}
          loadingLabel="Creating account"
          onPress={form.submit}
        />
      </View>
      <GoogleSignIn />
      <View style={styles.switch}>
        <AppText>Already have an account?</AppText>
        <Button variant="text" label="Sign in" href="/login" replace />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.lg },
  switch: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.md },
});
