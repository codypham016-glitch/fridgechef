import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { AuthLayout } from '@/components/account/auth-layout';
import { Button } from '@/components/common/button';
import { Notice } from '@/components/common/feedback';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { authErrorMessage } from '@/features/auth/errors';
import { resetPasswordSchema } from '@/features/auth/schemas';
import { useForm } from '@/hooks/use-form';
import { updatePassword } from '@/services/auth';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const toast = useToast();
  const auth = useAuth();
  const form = useForm({
    schema: resetPasswordSchema,
    initial: { password: '' },
    describeError: authErrorMessage,
    onSubmit: async ({ password }) => {
      await updatePassword(password);
      toast('Password changed');
      router.replace('/');
    },
  });

  if (auth.status !== 'signedIn') {
    return (
      <AuthLayout
        title="Ask for a new link"
        subtitle="To choose a new password, open the link in a password reset email."
      >
        <Button label="Send reset link" href="/forgot-password" replace />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password">
      <View style={{ gap: spacing.lg }}>
        <TextField
          label="New password"
          hint="At least 8 characters, with a letter and a number."
          password
          autoComplete="new-password"
          value={form.values.password}
          onChangeText={(value) => form.set('password', value)}
          error={form.errors.password}
          onSubmitEditing={form.submit}
        />
        {form.formError && <Notice tone="error">{form.formError}</Notice>}
        <Button
          label="Save password"
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={form.submit}
        />
      </View>
    </AuthLayout>
  );
}
