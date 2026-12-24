import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { colors, radius, spacing } from '@/constants/theme';
import {
  useApplySavedWeek,
  useDeleteSavedWeek,
  usePlan,
  useSavedWeeks,
  useSaveWeek,
} from '@/features/planner/queries';
import { rangeLabel, savedWeekSchema } from '@/features/planner/week';
import { useBusy, useRequestId } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import { useNow } from '@/hooks/use-now';
import type { SavedWeek } from '@/services/planner';
import { isDateKey, type DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

export default function SavedWeeksScreen() {
  const params = useLocalSearchParams<{ start?: string }>();
  const { today } = useNow();
  const start = params.start && isDateKey(params.start) ? params.start : today;
  const saved = useSavedWeeks();
  const count = usePlan(start).data?.length ?? 0;
  const close = useClose({ pathname: '/recipes', params: { section: 'week' } });

  return (
    <Screen>
      <Button variant="text" label="Back" onPress={close} />
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Saved weeks
      </AppText>
      {saved.isPending ? (
        <LoadingRows count={4} />
      ) : saved.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load your saved weeks')()}
          onRetry={() => saved.refetch()}
          retrying={saved.isFetching}
        />
      ) : (
        <View role="list" aria-label="Saved weeks" style={saved.data.length > 0 && styles.list}>
          {saved.data.map((week) => (
            <SavedWeekRow key={week.id} week={week} start={start} today={today} onAdded={close} />
          ))}
        </View>
      )}
      {count > 0 ? (
        <SaveCurrent count={count} start={start} />
      ) : (
        saved.data?.length === 0 && <AppText>Plan a few meals first.</AppText>
      )}
    </Screen>
  );
}

function SavedWeekRow(props: {
  week: SavedWeek;
  start: DateKey;
  today: DateKey;
  onAdded: () => void;
}) {
  const { week, start, today, onAdded } = props;
  const toast = useToast();
  const apply = useApplySavedWeek();
  const deleteWeek = useDeleteSavedWeek();
  const { busy, run } = useBusy();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add() {
    setError(null);
    try {
      const { length: added } = await apply.mutateAsync({ id: week.id, start, today });
      toast(
        added > 0
          ? `${pluralize(added, 'meal')} added from ${week.name}`
          : 'Those meals already have something planned',
      );
      onAdded();
    } catch {
      setError(requestErrorMessage(`add ${week.name}`)());
    }
  }

  async function remove() {
    setError(null);
    try {
      await deleteWeek.mutateAsync(week.id);
      toast(`${week.name} deleted`);
    } catch {
      setError(requestErrorMessage(`delete ${week.name}`)());
    }
  }

  return (
    <View role="listitem" style={styles.row}>
      <AppText variant="strong">{week.name}</AppText>
      <AppText variant="fine">{week.titles.join(', ')}</AppText>
      {error && <ErrorNote>{error}</ErrorNote>}
      <View style={styles.actions}>
        {deleting ? (
          <>
            <Button
              variant="danger"
              label="Delete week"
              subject={week.name}
              loading={busy}
              loadingLabel="Deleting"
              onPress={() => run(remove)}
            />
            <Button
              variant="text"
              label="Keep it"
              subject={week.name}
              onPress={() => setDeleting(false)}
            />
          </>
        ) : (
          <>
            <Button
              variant="text"
              label="Use this week"
              subject={week.name}
              loading={busy}
              loadingLabel="Adding"
              onPress={() => run(add)}
            />
            <Button
              variant="text"
              label="Delete"
              subject={week.name}
              onPress={() => setDeleting(true)}
            />
          </>
        )}
      </View>
    </View>
  );
}

function SaveCurrent({ count, start }: { count: number; start: DateKey }) {
  const toast = useToast();
  const saveWeek = useSaveWeek();
  const requests = useRequestId();
  const form = useForm({
    schema: savedWeekSchema,
    initial: { name: '' },
    describeError: requestErrorMessage('save this week'),
    onSubmit: async ({ name }) => {
      const kept = await saveWeek.mutateAsync({ id: requests.idFor(name), name, start });
      requests.done(name);
      toast(kept ? `${name} saved` : 'There are no meals to save');
      form.set('name', '');
    },
  });

  return (
    <Section title={`Save ${rangeLabel(start)}`} space="xxl">
      <View style={styles.save}>
        <TextField
          label="Name"
          placeholder="Busy week"
          value={form.values.name}
          onChangeText={(value) => form.set('name', value)}
          error={form.errors.name}
          onSubmitEditing={form.submit}
        />
        {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
        <Button
          label={`Save ${pluralize(count, 'meal')}`}
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={form.submit}
          style={styles.start}
        />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.lg },
  list: { gap: spacing.md },
  row: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
  save: { gap: spacing.lg },
  start: { alignSelf: 'flex-start' },
});
