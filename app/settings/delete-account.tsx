import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { useClose } from '@/hooks/use-close';
import { deleteAccount } from '@/services/auth';
import { requestErrorMessage } from '@/utils/errors';

export default function DeleteAccountScreen() {
  const close = useClose('/profile');
  const { email } = useAccount();
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const matches = typed.trim().toLowerCase() === email.toLowerCase();

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteAccount();
    } catch {
      setError(requestErrorMessage('delete your account')());
      setDeleting(false);
    }
  }

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1}>
        Delete account
      </AppText>
      <View style={styles.content}>
        <AppText>
          This permanently deletes your profile, ingredients, recipes, meal plans, shopping lists
          and photos. We can&apos;t bring them back.
        </AppText>
        <TextField
          label="Type your email to confirm"
          hint={email}
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          value={typed}
          onChangeText={setTyped}
        />
        {error && <ErrorNote>{error}</ErrorNote>}
        <View style={styles.actions}>
          <Button variant="secondary" label="Keep account" disabled={deleting} onPress={close} />
          <Button
            variant="danger"
            label="Delete account"
            disabled={!matches}
            loading={deleting}
            loadingLabel="Deleting"
            onPress={handleDelete}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { marginTop: spacing.lg, gap: spacing.xl },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
