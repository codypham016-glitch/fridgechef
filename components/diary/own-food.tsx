import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AiPermission, useAiAllowed } from '@/components/ai/ai-permission';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { CheckRow } from '@/components/common/check-row';
import { ErrorNote } from '@/components/common/feedback';
import { TextField } from '@/components/common/text-field';
import { isWeb, spacing } from '@/constants/theme';
import { eatenOfOwn, ownEntrySchema, type OwnEntry } from '@/features/diary/diary';
import { readingErrorMessage } from '@/features/diary/reading';
import { useForm } from '@/hooks/use-form';
import { usePhotoPicker } from '@/hooks/use-photo-picker';
import { readLabel } from '@/services/meal-reader';
import { encodePhoto } from '@/services/photos';
import { requestErrorMessage } from '@/utils/errors';

import { NumberFields } from './number-fields';

/** Food in someone's own words, with the numbers they know or a label says. */
export function OwnFood(props: {
  title?: string;
  onAdd: (values: OwnEntry, keep: boolean) => Promise<void>;
}) {
  const [keep, setKeep] = useState(false);
  const form = useForm({
    schema: ownEntrySchema,
    initial: {
      title: props.title ?? '',
      serving: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
    },
    describeError: requestErrorMessage('save this'),
    onSubmit: (values) => props.onAdd(values, keep),
  });
  const { values, errors, set } = form;
  return (
    <>
      <TextField
        label="What was it?"
        placeholder="Slice of pizza at work"
        value={values.title}
        onChangeText={(value) => set('title', value)}
        error={errors.title}
        onSubmitEditing={form.submit}
      />
      <LabelPhoto
        onRead={(label) => {
          const words = (value: number | null) => (value === null ? '' : String(value));
          form.restore({
            title: values.title || (label.name ?? ''),
            serving: label.serving?.slice(0, 60) ?? '',
            calories: words(label.calories),
            protein: words(label.protein),
            carbs: words(label.carbs),
            fat: words(label.fat),
          });
        }}
      />
      <TextField
        label="How much is that?"
        hint="Optional, such as 1 bowl."
        value={values.serving}
        onChangeText={(value) => set('serving', value)}
        error={errors.serving}
        onSubmitEditing={form.submit}
      />
      <NumberFields values={values} errors={errors} onChange={set} onSubmit={form.submit} />
      <CheckRow
        label="Save to my foods"
        detail="It shows up when you search, so you only type it once."
        checked={keep}
        onPress={() => setKeep(!keep)}
      />
      {eatenOfOwn(values).calories !== null && values.calories === '' && (
        <AppText variant="fine">
          We&apos;ll work the calories out from the protein, carbs and fat.
        </AppText>
      )}
      {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
      <Button
        label="Add it"
        loading={form.submitting}
        loadingLabel="Adding"
        onPress={form.submit}
        style={styles.start}
      />
    </>
  );
}

type Label = Awaited<ReturnType<typeof readLabel>>;

/** Copies the numbers from a photo of a nutrition label into the fields, where they can be checked. */
function LabelPhoto({ onRead }: { onRead: (label: Label) => void }) {
  const allowed = useAiAllowed();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const photo = usePhotoPicker(async (picked) => {
    const { base64 } = await encodePhoto(picked);
    try {
      onRead(await readLabel(base64));
      setDone(true);
    } catch (reason) {
      setError(readingErrorMessage(reason, 'label'));
    }
  });

  function choose(source: 'camera' | 'library') {
    setError(null);
    setDone(false);
    if (allowed) photo.choose(source);
    else setAsking(true);
  }
  const problem = error ?? photo.error;
  return (
    <View style={styles.label}>
      <View style={styles.buttons}>
        {!isWeb && (
          <Button
            variant="secondary"
            label="Take a photo of the label"
            disabled={photo.choosing}
            onPress={() => choose('camera')}
          />
        )}
        <Button
          variant="secondary"
          label={isWeb ? 'Fill in from a photo of the label' : 'Choose a photo'}
          loading={photo.choosing}
          loadingLabel="Reading the label"
          onPress={() => choose('library')}
        />
      </View>
      {asking && !allowed && (
        <AiPermission onAllowed={() => setAsking(false)} onDecline={() => setAsking(false)} />
      )}
      {done && <AppText role="status">Filled in. Check it against the label.</AppText>}
      {problem && <ErrorNote>{problem}</ErrorNote>}
    </View>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start' },
  label: { gap: spacing.md },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
