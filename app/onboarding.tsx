import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { KitchenFields } from '@/components/account/kitchen-fields';
import {
  HouseholdFields,
  RestrictionFields,
  TasteFields,
} from '@/components/account/preference-fields';
import { AppText } from '@/components/common/app-text';
import { ChefSays } from '@/components/common/chef';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Logo } from '@/components/common/logo';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { useAccount, useSaveAccount } from '@/features/auth/use-account';
import {
  preferencesSchema,
  toAccountChanges,
  toPreferencesValues,
  type PreferencesValues,
} from '@/features/preferences/preferences-form';
import { useForm } from '@/hooks/use-form';
import { requestErrorMessage } from '@/utils/errors';

const steps = [
  {
    title: 'Who are you cooking for?',
    subtitle: null,
    Fields: HouseholdFields,
    fields: ['fullName', 'householdSize', 'experience'],
  },
  {
    title: "Anything you can't eat?",
    // The one subtitle in the app: people should know these are limits, not tastes.
    subtitle: 'These are firm limits for every recipe idea. Leave them blank if none apply.',
    Fields: RestrictionFields,
    fields: ['allergies', 'diets'],
  },
  {
    title: "What's your kitchen like?",
    subtitle: null,
    Fields: KitchenFields,
    fields: ['equipment', 'alwaysHome', 'notes'],
  },
  {
    title: 'What do you like?',
    subtitle: null,
    Fields: TasteFields,
    fields: ['foods', 'goals', 'cuisines', 'dislikes', 'cookingMinutes', 'weeklyBudget'],
  },
] as const satisfies readonly {
  fields: readonly (keyof PreferencesValues)[];
  [key: string]: unknown;
}[];

export default function OnboardingScreen() {
  const account = useAccount();
  const save = useSaveAccount();
  const toast = useToast();
  const [stepIndex, setStepIndex] = useState(0);

  const form = useForm({
    schema: preferencesSchema,
    initial: toPreferencesValues(account),
    describeError: requestErrorMessage('save your answers'),
    onSubmit: async (values) => {
      const { profile, preferences } = toAccountChanges(values);
      // Saving onboarded_at opens the app through the route guard.
      await save.mutateAsync({
        profile: { ...profile, onboarded_at: new Date().toISOString() },
        preferences,
      });
      toast('Your kitchen is ready');
    },
  });

  const step = steps[stepIndex]!;
  const last = stepIndex === steps.length - 1;

  function goNext() {
    if (last) form.submit();
    else if (form.validate(step.fields)) setStepIndex(stepIndex + 1);
  }

  return (
    <Screen
      key={stepIndex}
      top={
        <>
          <View style={styles.top}>
            <Logo height={56} />
            <AppText variant="label">{`${stepIndex + 1} of ${steps.length}`}</AppText>
          </View>
          <View style={styles.title}>
            <ChefSays size={104} mood={last ? 'cheering' : 'happy'}>
              <AppText variant="title" headingLevel={1} style={styles.question}>
                {step.title}
              </AppText>
              {step.subtitle && <AppText>{step.subtitle}</AppText>}
            </ChefSays>
          </View>
        </>
      }
    >
      <View style={styles.fields}>
        <step.Fields values={form.values} errors={form.errors} set={form.set} />
      </View>
      {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
      <View style={styles.actions}>
        <Button
          label={last ? 'Finish setup' : 'Continue'}
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={goNext}
        />
        {stepIndex > 0 && (
          <Button
            variant="text"
            label="Back"
            disabled={form.submitting}
            onPress={() => setStepIndex(stepIndex - 1)}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { marginTop: spacing.lg },
  question: { fontSize: 27, lineHeight: 31 },
  fields: { marginBottom: spacing.xxl, gap: spacing.xl },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
});
