import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { MealChips } from '@/components/diary/meal-choice';
import { NumberFields } from '@/components/diary/number-fields';
import { spacing } from '@/constants/theme';
import {
  describeTimes,
  eatenOfOwn,
  ownEntrySchema,
  scaleEaten,
  type OwnEntry,
} from '@/features/diary/diary';
import { useDeleteEntry, useLogEntry, useSaveEntry } from '@/features/diary/queries';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import type { LogEntry } from '@/services/food-log';
import { requestErrorMessage } from '@/utils/errors';

/** Corrects something written down: what it was, how much of it, its numbers and its meal. */
export default function ChangeEatenScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const close = useClose('/diary');
  const entry = useLogEntry(id);
  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Change what I ate
      </AppText>
      {entry.isPending ? (
        <LoadingRows count={3} />
      ) : entry.data ? (
        <Change key={entry.data.id} entry={entry.data} onDone={close} />
      ) : entry.isError ? (
        <ErrorState
          message={requestErrorMessage('load this')()}
          onRetry={() => entry.refetch()}
          retrying={entry.isFetching}
        />
      ) : (
        <EmptyState message="That one was removed.">
          <Button label="Go back" onPress={close} />
        </EmptyState>
      )}
    </Screen>
  );
}

const times = [
  { value: '0.5', label: 'Half of it' },
  { value: '1', label: 'As it is' },
  { value: '1.5', label: '1½ times' },
  { value: '2', label: 'Twice' },
] as const;
type Times = (typeof times)[number]['value'];

const words = (value: number | null) => (value === null ? '' : String(value));
const numbersOf = (entry: Pick<LogEntry, 'calories' | 'protein' | 'carbs' | 'fat'>) => ({
  calories: words(entry.calories),
  protein: words(entry.protein),
  carbs: words(entry.carbs),
  fat: words(entry.fat),
});

function Change({ entry, onDone }: { entry: LogEntry; onDone: () => void }) {
  const save = useSaveEntry();
  const remove = useDeleteEntry();
  const toast = useToast();
  const [meal, setMeal] = useState(entry.meal);
  const [factor, setFactor] = useState<Times>('1');
  const initial: OwnEntry = {
    title: entry.title,
    serving: entry.portion ?? '',
    ...numbersOf(entry),
  };
  const form = useForm({
    schema: ownEntrySchema,
    initial,
    describeError: requestErrorMessage('save this'),
    onSubmit: async (values) => {
      const typed = numbersOf(scaleEaten(entry, Number(factor)));
      const same = (Object.keys(typed) as (keyof typeof typed)[]).every(
        (key) => typed[key] === values[key],
      );
      await save.mutateAsync({
        ...entry,
        meal,
        title: values.title,
        portion: values.serving || null,
        // Numbers someone typed are theirs, so they are no estimate and leave nothing out.
        ...(same
          ? scaleEaten(entry, Number(factor))
          : { ...eatenOfOwn(values), is_estimate: false }),
      });
      toast('Changed');
      onDone();
    },
  });
  const { values, errors, set } = form;

  function choose(next: Times) {
    setFactor(next);
    form.restore({
      title: values.title,
      serving: describeTimes(entry.portion, Number(next)) ?? '',
      ...numbersOf(scaleEaten(entry, Number(next))),
    });
  }

  async function take() {
    try {
      await remove.mutateAsync(entry.id);
    } catch {
      toast("We couldn't remove that.", { tone: 'error' });
      return;
    }
    toast(`${entry.title} removed`, {
      action: {
        label: 'Undo',
        onPress: () =>
          save.mutate(entry, {
            onError: () => toast("We couldn't put that back.", { tone: 'error' }),
          }),
      },
    });
    onDone();
  }

  return (
    <View style={styles.parts}>
      <MealChips meal={meal} onChange={setMeal} />
      <TextField
        label="What was it?"
        value={values.title}
        onChangeText={(value) => set('title', value)}
        error={errors.title}
        onSubmitEditing={form.submit}
      />
      <ChoiceChips label="How much of it?" options={times} value={factor} onChange={choose} />
      <TextField
        label="Amount in words"
        value={values.serving}
        onChangeText={(value) => set('serving', value)}
        error={errors.serving}
        onSubmitEditing={form.submit}
      />
      <NumberFields values={values} errors={errors} onChange={set} onSubmit={form.submit} />
      {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
      <View style={styles.buttons}>
        <Button
          label="Save"
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={form.submit}
        />
        <Button
          variant="text"
          label="Remove it"
          disabled={remove.isPending || form.submitting}
          onPress={take}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm },
  parts: { marginTop: spacing.lg, gap: spacing.lg },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
});
