import { StyleSheet, View } from 'react-native';

import {
  AlwaysHomeFields,
  ApplianceFields,
  NotesFields,
  SpotFields,
} from '@/components/account/kitchen-fields';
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

const parts = [
  { title: 'In your own words', Fields: NotesFields },
  { title: 'Appliances', Fields: ApplianceFields },
  { title: 'Always at home', Fields: AlwaysHomeFields },
  { title: 'Your own places', Fields: SpotFields },
] as const;

/** What this kitchen has, what it is called and how its people cook. Everything is optional. */
export default function MyKitchenScreen() {
  const toast = useToast();
  const account = useAccount();
  const save = useSaveAccount();
  const close = useClose('/kitchen');

  const form = useForm({
    schema: preferencesSchema,
    initial: toPreferencesValues(account),
    describeError: requestErrorMessage('save your kitchen'),
    onSubmit: async (values) => {
      await save.mutateAsync(toAccountChanges(values));
      toast('Your kitchen is saved');
      close();
    },
  });

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1}>
        My kitchen
      </AppText>
      <AppText>No two are the same. Fill in what helps and skip the rest.</AppText>
      {parts.map(({ title, Fields }) => (
        <Section key={title} title={title}>
          <View style={styles.fields}>
            <Fields values={form.values} errors={form.errors} set={form.set} />
          </View>
        </Section>
      ))}
      <View style={styles.finish}>
        {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
        <View style={styles.actions}>
          <Button
            label="Save my kitchen"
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
