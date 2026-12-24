import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  HouseholdFields,
  RestrictionFields,
  TasteFields,
} from '@/components/account/preference-fields';
import { Button } from '@/components/common/button';
import { Notice } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { PageHeader, Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { useAccount, useSaveAccount } from '@/features/auth/use-account';
import {
  preferencesSchema,
  toAccountChanges,
  toPreferencesValues,
} from '@/features/preferences/preferences-form';
import { useForm } from '@/hooks/use-form';
import { requestErrorMessage } from '@/utils/errors';

export default function PreferencesScreen() {
  const router = useRouter();
  const toast = useToast();
  const account = useAccount();
  const save = useSaveAccount();

  const close = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

  const form = useForm({
    schema: preferencesSchema,
    initial: toPreferencesValues(account),
    describeError: requestErrorMessage('save your preferences'),
    onSubmit: async (values) => {
      await save.mutateAsync(toAccountChanges(values));
      toast('Preferences saved');
      close();
    },
  });

  return (
    <Screen narrow>
      <PageHeader title="Preferences" />
      <Panel title="You">
        <HouseholdFields {...form} />
      </Panel>
      <Panel title="Allergies and diet">
        <RestrictionFields {...form} />
      </Panel>
      <Panel title="Taste and time">
        <TasteFields {...form} />
      </Panel>
      {form.formError && <Notice tone="error">{form.formError}</Notice>}
      <View style={styles.actions}>
        <Button variant="secondary" label="Cancel" disabled={form.submitting} onPress={close} />
        <Button
          label="Save preferences"
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={form.submit}
          style={styles.save}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.md },
  save: { flex: 1 },
});
