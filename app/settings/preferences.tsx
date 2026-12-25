import { StyleSheet, View } from 'react-native';

import {
  HouseholdFields,
  RestrictionFields,
  TasteFields,
} from '@/components/account/preference-fields';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { useAccount, useSaveAccount } from '@/features/auth/use-account';
import {
  preferencesSchema,
  toAccountChanges,
  toPreferencesValues,
} from '@/features/preferences/preferences-form';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import { requestErrorMessage } from '@/utils/errors';

export default function PreferencesScreen() {
  const toast = useToast();
  const account = useAccount();
  const save = useSaveAccount();

  const close = useClose('/profile');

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
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1}>
        Preferences
      </AppText>
      <Section title="Your household" space="lg">
        <View style={styles.fields}>
          <HouseholdFields {...form} />
        </View>
      </Section>
      <Section title="Allergies and diet">
        <View style={styles.fields}>
          <RestrictionFields {...form} />
        </View>
      </Section>
      <Section title="Taste and time">
        <View style={styles.fields}>
          <TasteFields {...form} />
        </View>
      </Section>
      <View style={styles.finish}>
        {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
        <View style={styles.actions}>
          <Button
            label="Save preferences"
            loading={form.submitting}
            loadingLabel="Saving"
            onPress={form.submit}
          />
          <Button variant="text" label="Cancel" disabled={form.submitting} onPress={close} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.xl },
  finish: { marginTop: spacing.xxl, gap: spacing.lg },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
});
