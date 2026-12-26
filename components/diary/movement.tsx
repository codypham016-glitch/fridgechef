import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote } from '@/components/common/feedback';
import { IconButton } from '@/components/common/icon-button';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { exerciseIdeas, exerciseSchema } from '@/features/diary/body';
import { formatCalories } from '@/features/diary/diary';
import { useDeleteExercise, useExercise, useSaveExercise } from '@/features/diary/queries';
import { useRequestId } from '@/hooks/use-busy';
import { useForm } from '@/hooks/use-form';
import type { Exercise } from '@/services/body-log';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

/** What someone did that day. Its calories stay apart from food, because eating isn't earned. */
export function Movement({ day }: { day: DateKey }) {
  const exercise = useExercise(day);
  const save = useSaveExercise();
  const remove = useDeleteExercise();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  if (!exercise.data) return null;

  async function take(one: Exercise) {
    try {
      await remove.mutateAsync(one.id);
      toast(`${one.title} removed`, {
        action: {
          label: 'Undo',
          onPress: () =>
            save.mutate(one, {
              onError: () => toast("We couldn't put that back.", { tone: 'error' }),
            }),
        },
      });
    } catch {
      toast("We couldn't remove that.", { tone: 'error' });
    }
  }

  return (
    <Section
      title="Exercise"
      aside={
        !adding && <Button variant="text" label="Add exercise" onPress={() => setAdding(true)} />
      }
    >
      {exercise.data.length > 0 ? (
        <ListCard label="Exercise">
          {exercise.data.map((one) => (
            <ListRow
              key={one.id}
              title={one.title}
              detail={
                <AppText variant="fine">
                  {`${one.minutes} min`}
                  {one.calories !== null && `, ${formatCalories(one.calories)} calories`}
                </AppText>
              }
              end={
                <IconButton
                  quiet
                  icon={Trash2}
                  label={`Remove ${one.title}`}
                  onPress={() => take(one)}
                />
              }
            />
          ))}
        </ListCard>
      ) : (
        !adding && <AppText>Nothing written down.</AppText>
      )}
      {adding && <AddExercise day={day} onDone={() => setAdding(false)} />}
    </Section>
  );
}

function AddExercise({ day, onDone }: { day: DateKey; onDone: () => void }) {
  const save = useSaveExercise();
  const requests = useRequestId();
  const form = useForm({
    schema: exerciseSchema,
    initial: { title: '', minutes: '30', calories: '' },
    describeError: requestErrorMessage('save this'),
    onSubmit: async (values) => {
      const wish = JSON.stringify([day, values]);
      await save.mutateAsync({
        id: requests.idFor(wish),
        done_on: day,
        title: values.title,
        minutes: Number(values.minutes),
        calories: values.calories === '' ? null : Number(values.calories),
      });
      requests.done(wish);
      onDone();
    },
  });
  const { values, errors, set } = form;
  return (
    <View style={styles.form}>
      <ChoiceChips
        hideLabel
        label="Kind of exercise"
        options={exerciseIdeas.map((idea) => ({ value: idea, label: idea }))}
        value={exerciseIdeas.includes(values.title) ? values.title : null}
        onChange={(idea) => set('title', idea)}
      />
      <TextField
        label="What did you do?"
        value={values.title}
        onChangeText={(value) => set('title', value)}
        error={errors.title}
        onSubmitEditing={form.submit}
      />
      <View style={styles.two}>
        <View style={styles.half}>
          <TextField
            label="Minutes"
            inputMode="numeric"
            value={values.minutes}
            onChangeText={(value) => set('minutes', value)}
            error={errors.minutes}
            onSubmitEditing={form.submit}
          />
        </View>
        <View style={styles.half}>
          <TextField
            label="Calories burned"
            placeholder="Optional"
            inputMode="numeric"
            value={values.calories}
            onChangeText={(value) => set('calories', value)}
            error={errors.calories}
            onSubmitEditing={form.submit}
          />
        </View>
      </View>
      <AppText variant="fine">
        Use the number from your watch or machine. It isn&apos;t taken off what you ate.
      </AppText>
      {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
      <View style={styles.buttons}>
        <Button
          variant="secondary"
          label="Save exercise"
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={form.submit}
        />
        <Button variant="text" label="Cancel" onPress={onDone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg, marginTop: spacing.sm },
  two: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1, minWidth: 0 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
});
