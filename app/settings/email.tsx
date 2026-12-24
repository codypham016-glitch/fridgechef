import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { changeEmailSchema } from '@/features/auth/schemas';
import { useAccount } from '@/features/auth/use-account';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import { requestEmailChange } from '@/services/auth';

export default function EmailScreen() {
  const { email } = useAccount();
  const close = useClose('/profile');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm({
    schema: changeEmailSchema(email),
    initial: { email: '' },
    describeError: authErrorMessage,
    onSubmit: async (values) => {
      await requestEmailChange(values.email);
      setSentTo(values.email);
    },
  });

  return (
    <Screen>
      <Button variant="text" label="Back" onPress={close} />
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Change your email
      </AppText>
      {sentTo ? (
        <View role="status" style={styles.form}>
          <AppText>
            {`We sent a link to ${email} and one to ${sentTo}. Open both, and your email changes.`}
          </AppText>
          <AppText>Until then you sign in with {email}.</AppText>
          <Button label="Done" onPress={close} style={styles.start} />
        </View>
      ) : (
        <View style={styles.form}>
          <AppText>You sign in with {email}.</AppText>
          <TextField
            label="New email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            value={form.values.email}
            onChangeText={(value) => form.set('email', value)}
            error={form.errors.email}
            onSubmitEditing={form.submit}
          />
          {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
          <Button
            label="Send links"
            loading={form.submitting}
            loadingLabel="Sending"
            onPress={form.submit}
            style={styles.start}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.lg },
  form: { gap: spacing.lg },
  start: { alignSelf: 'flex-start' },
});
