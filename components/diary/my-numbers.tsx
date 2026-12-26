import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Disclosure } from '@/components/common/disclosure';
import { ErrorNote } from '@/components/common/feedback';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { useAccount, useSavePreferences } from '@/features/auth/use-account';
import {
  measuresOf,
  readWaterGoal,
  waterGoalIn,
  waterGoalSchema,
  type Measures,
} from '@/features/diary/body';
import { formatCalories, readTargets, targets, targetsSchema } from '@/features/diary/diary';
import { useForm } from '@/hooks/use-form';
import { requestErrorMessage } from '@/utils/errors';

/** Numbers to compare a day with. People bring their own: the app never works one out for them. */
export function MyNumbers() {
  const { preferences } = useAccount();
  const [open, setOpen] = useState(false);
  const measures = measuresOf(preferences.measures);
  const { daily_calories: daily } = preferences;
  return (
    <Disclosure
      label="My daily numbers"
      value={daily ? `${formatCalories(daily)} calories` : 'None'}
      open={open}
      onToggle={() => setOpen(!open)}
    >
      <Units measures={measures} />
      <NumbersForm key={measures} measures={measures} onDone={() => setOpen(false)} />
    </Disclosure>
  );
}

function Units({ measures }: { measures: Measures }) {
  const save = useSavePreferences();
  const toast = useToast();
  return (
    <ChoiceChips
      label="Units"
      options={[
        { value: 'us', label: 'Pounds, ounces' },
        { value: 'metric', label: 'Kilos, liters' },
      ]}
      value={measures}
      onChange={(next) => {
        if (next !== measures && !save.isPending)
          save.mutate(
            { measures: next },
            { onError: () => toast("We couldn't change the units.", { tone: 'error' }) },
          );
      }}
    />
  );
}

function NumbersForm({ measures, onDone }: { measures: Measures; onDone: () => void }) {
  const { preferences } = useAccount();
  const save = useSavePreferences();
  const toast = useToast();
  const { daily_water_ml: water } = preferences;
  const form = useForm({
    schema: targetsSchema.extend(waterGoalSchema(measures).shape),
    initial: {
      daily_calories: preferences.daily_calories?.toString() ?? '',
      daily_protein: preferences.daily_protein?.toString() ?? '',
      daily_carbs: preferences.daily_carbs?.toString() ?? '',
      daily_fat: preferences.daily_fat?.toString() ?? '',
      water: water ? String(waterGoalIn(water, measures)) : '',
    },
    describeError: requestErrorMessage('save your numbers'),
    onSubmit: async (values) => {
      await save.mutateAsync({
        ...readTargets(values),
        daily_water_ml: readWaterGoal(values.water, measures),
      });
      toast('Numbers saved');
      onDone();
    },
  });
  const { values, errors, set } = form;
  const [calories, ...macros] = targets;
  return (
    <>
      <TextField
        label={calories.label}
        hint="All of these are optional. What fits you depends on your body and your health, so ask a doctor or dietitian if you're not sure."
        inputMode="numeric"
        value={values.daily_calories}
        onChangeText={(value) => set('daily_calories', value)}
        error={errors.daily_calories}
        onSubmitEditing={form.submit}
      />
      <View style={styles.three}>
        {macros.map(({ key, label }) => (
          <View key={key} style={styles.third}>
            <TextField
              label={label}
              inputMode="numeric"
              value={values[key]}
              onChangeText={(value) => set(key, value)}
              error={errors[key]}
              onSubmitEditing={form.submit}
            />
          </View>
        ))}
      </View>
      <TextField
        label={`Water, ${measures === 'us' ? 'oz' : 'ml'}`}
        inputMode="numeric"
        value={values.water}
        onChangeText={(value) => set('water', value)}
        error={errors.water}
        onSubmitEditing={form.submit}
      />
      {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
      <Button
        variant="secondary"
        label="Save numbers"
        loading={form.submitting}
        loadingLabel="Saving"
        onPress={form.submit}
        style={styles.start}
      />
      <AppText variant="fine">These only show next to what you wrote down.</AppText>
    </>
  );
}

const styles = StyleSheet.create({
  three: { flexDirection: 'row', gap: spacing.md },
  third: { flex: 1, minWidth: 0 },
  start: { alignSelf: 'flex-start' },
});
