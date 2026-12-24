import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Notice } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { PageHeader, Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { deleteAccount } from '@/services/auth';
import { requestErrorMessage } from '@/utils/errors';

export default function DeleteAccountScreen() {
  const router = useRouter();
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
    <Screen narrow>
      <PageHeader title="Delete account" />
      <Panel>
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
        {error && <Notice tone="error">{error}</Notice>}
        <View style={styles.actions}>
          <Button
            variant="secondary"
            label="Keep account"
            disabled={deleting}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
          />
          <Button
            variant="danger"
            label="Delete account"
            disabled={!matches}
            loading={deleting}
            loadingLabel="Deleting"
            onPress={handleDelete}
          />
        </View>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
