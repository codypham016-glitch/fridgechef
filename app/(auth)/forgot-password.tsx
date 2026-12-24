import { useState } from 'react';
import { View } from 'react-native';

import { AuthLayout } from '@/components/account/auth-layout';
import { Button } from '@/components/common/button';
import { Notice } from '@/components/common/feedback';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { forgotPasswordSchema } from '@/features/auth/schemas';
import { useForm } from '@/hooks/use-form';
import { requestPasswordReset } from '@/services/auth';

export default function ForgotPasswordScreen() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm({
    schema: forgotPasswordSchema,
    initial: { email: '' },
    describeError: authErrorMessage,
    onSubmit: async ({ email }) => {
      await requestPasswordReset(email);
      setSentTo(email);
    },
  });

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we'll send you a link to choose a new one."
    >
      <View style={{ gap: spacing.lg }}>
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
        {form.formError && <Notice tone="error">{form.formError}</Notice>}
        {/* Worded so it never reveals whether an account exists. */}
        {sentTo && !form.formError && (
          <Notice tone="success">{`If ${sentTo} has an account, a reset link is on its way.`}</Notice>
        )}
        <Button
          label="Send reset link"
          loading={form.submitting}
          loadingLabel="Sending"
          onPress={form.submit}
        />
        <Button variant="quiet" label="Back to sign in" href="/login" replace />
      </View>
    </AuthLayout>
  );
}
