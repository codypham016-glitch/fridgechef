import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  HouseholdFields,
  RestrictionFields,
  TasteFields,
} from '@/components/account/preference-fields';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Notice } from '@/components/common/feedback';
import { Logo } from '@/components/common/logo';
import { PageHeader, Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { colors, spacing } from '@/constants/theme';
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
    subtitle: 'Recipes will use this for serving sizes and level of detail.',
    Fields: HouseholdFields,
    fields: ['fullName', 'householdSize', 'experience'],
  },
  {
    title: "Anything you can't eat?",
    subtitle: 'We treat these as firm limits. Leave them blank if none apply.',
    Fields: RestrictionFields,
    fields: ['allergies', 'diets'],
  },
  {
    title: 'What do you like?',
    subtitle: 'All optional. You can change any of this later in your profile.',
    Fields: TasteFields,
    fields: ['foods', 'cuisines', 'dislikes', 'cookingMinutes', 'weeklyBudget'],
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
    <Screen narrow key={stepIndex}>
      <Logo />
      <View style={styles.progress}>
        <View style={styles.track} aria-hidden>
          {steps.map((item, index) => (
            <View
              key={item.title}
              style={[styles.segment, index <= stepIndex && styles.segmentDone]}
            />
          ))}
        </View>
        <AppText variant="caption" color="inkMuted">
          {`Step ${stepIndex + 1} of ${steps.length}`}
        </AppText>
      </View>
      <PageHeader title={step.title} subtitle={step.subtitle} />
      <step.Fields values={form.values} errors={form.errors} set={form.set} />
      {form.formError && <Notice tone="error">{form.formError}</Notice>}
      <View style={styles.actions}>
        {stepIndex > 0 && (
          <Button
            variant="secondary"
            label="Back"
            disabled={form.submitting}
            onPress={() => setStepIndex(stepIndex - 1)}
          />
        )}
        <Button
          label={last ? 'Finish setup' : 'Continue'}
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={goNext}
          style={styles.next}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { gap: spacing.sm },
  track: { flexDirection: 'row', gap: spacing.sm },
  segment: { flex: 1, height: 6, borderRadius: 2, backgroundColor: colors.sageStrong },
  segmentDone: { backgroundColor: colors.forest },
  actions: { flexDirection: 'row', gap: spacing.md },
  next: { flex: 1 },
});
