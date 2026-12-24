import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AuthLayout } from '@/components/account/auth-layout';
import { ResendConfirmation } from '@/components/account/resend-confirmation';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Notice } from '@/components/common/feedback';
import { TextLink } from '@/components/common/panel';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import { authErrorMessage, isUnconfirmedEmail } from '@/features/auth/errors';
import { loginSchema } from '@/features/auth/schemas';
import { useForm } from '@/hooks/use-form';
import { signIn } from '@/services/auth';

export default function LoginScreen() {
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const form = useForm({
    schema: loginSchema,
    initial: { email: '', password: '' },
    describeError: authErrorMessage,
    onSubmit: async (values) => {
      setUnconfirmedEmail(null);
      try {
        await signIn(values);
      } catch (error) {
        if (isUnconfirmedEmail(error)) setUnconfirmedEmail(values.email);
        throw error;
      }
    },
  });

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to see what's in your kitchen.">
      <View style={styles.fields}>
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
          password
          autoComplete="current-password"
          value={form.values.password}
          onChangeText={(value) => form.set('password', value)}
          error={form.errors.password}
          onSubmitEditing={form.submit}
        />
        {form.formError && <Notice tone="error">{form.formError}</Notice>}
        {unconfirmedEmail && <ResendConfirmation email={unconfirmedEmail} />}
        <Button
          label="Sign in"
          loading={form.submitting}
          loadingLabel="Signing in"
          onPress={form.submit}
        />
        <View style={styles.center}>
          <TextLink label="Forgot password?" href="/forgot-password" />
        </View>
      </View>
      <View style={styles.switch}>
        <AppText color="inkMuted">New to FridgeChef?</AppText>
        <TextLink label="Create account" href="/signup" replace />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.lg },
  center: { alignItems: 'center' },
  switch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md },
});
