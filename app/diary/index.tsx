import { useLocalSearchParams, useRouter } from 'expo-router';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Disclosure } from '@/components/common/disclosure';
import { ErrorState } from '@/components/common/feedback';
import { IconButton } from '@/components/common/icon-button';
import { ListCard, ListRow, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { DayTotalFigure } from '@/components/diary/day-total';
import { WeekStrip } from '@/components/diary/week-strip';
import { spacing } from '@/constants/theme';
import { useAccount, useSavePreferences } from '@/features/auth/use-account';
import {
  dailySchema,
  formatCalories,
  mealAt,
  mealTimes,
  totalOf,
  weekUpTo,
} from '@/features/diary/diary';
import { useDeleteEntry, useDiaryWeek, useSaveEntry } from '@/features/diary/queries';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import { useNow } from '@/hooks/use-now';
import type { LogEntry } from '@/services/food-log';
import { formatDate, isDateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

/** What someone ate on a day, and what was in it. */
export default function DiaryScreen() {
  const params = useLocalSearchParams<{ date?: string }>();
  const router = useRouter();
  const close = useClose('/');
  const { today } = useNow();
  const { preferences } = useAccount();
  const asked = params.date && isDateKey(params.date) && params.date <= today ? params.date : today;
  // The strip stays on this week as long as the day is in it.
  const last = weekUpTo(today).includes(asked) ? today : asked;
  const week = useDiaryWeek(last);
  const entries = (week.data ?? []).filter((entry) => entry.eaten_on === asked);

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        What I ate
      </AppText>
      {week.isPending ? (
        <LoadingRows count={4} />
      ) : week.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load what you ate')()}
          onRetry={() => week.refetch()}
          retrying={week.isFetching}
        />
      ) : (
        <>
          <WeekStrip
            last={last}
            chosen={asked}
            entries={week.data}
            onChoose={(date) => router.setParams({ date })}
          />
          <Section title={asked === today ? 'Today' : formatDate(asked, DAY)}>
            {entries.length > 0 ? (
              <DayTotalFigure total={totalOf(entries)} daily={preferences.daily_calories} />
            ) : (
              <AppText>Nothing written down yet.</AppText>
            )}
          </Section>
          <Button
            label="Add something"
            href={{
              pathname: '/diary/add',
              params: { date: asked, meal: mealAt(new Date().getHours()) },
            }}
            style={styles.add}
          />
          {mealTimes.map(({ value, label }) => (
            <Meal
              key={value}
              label={label}
              entries={entries.filter((entry) => entry.meal === value)}
            />
          ))}
          <DailyNumber />
        </>
      )}
    </Screen>
  );
}

const DAY = { weekday: 'long', month: 'long', day: 'numeric' } as const;

function Meal({ label, entries }: { label: string; entries: readonly LogEntry[] }) {
  const toast = useToast();
  const save = useSaveEntry();
  const remove = useDeleteEntry();
  if (entries.length === 0) return null;
  const { calories } = totalOf(entries);

  async function putBack(entry: LogEntry) {
    try {
      await save.mutateAsync(entry);
    } catch {
      toast("We couldn't put that back.", { tone: 'error' });
    }
  }

  async function take(entry: LogEntry) {
    try {
      await remove.mutateAsync(entry.id);
      toast(`${entry.title} removed`, { action: { label: 'Undo', onPress: () => putBack(entry) } });
    } catch {
      toast("We couldn't remove that.", { tone: 'error' });
    }
  }

  return (
    <Section title={label} aside={<AppText variant="label">{formatCalories(calories)}</AppText>}>
      <ListCard label={label}>
        {entries.map((entry) => (
          <ListRow
            key={entry.id}
            title={entry.title}
            detail={entry.portion && <AppText variant="fine">{entry.portion}</AppText>}
            end={
              <View style={styles.end}>
                <AppText variant="label" style={styles.amount}>
                  {entry.calories === null
                    ? 'Not known'
                    : `${entry.is_partial ? 'at least ' : ''}${formatCalories(entry.calories)}`}
                </AppText>
                <IconButton
                  quiet
                  icon={Trash2}
                  label={`Remove ${entry.title}`}
                  onPress={() => take(entry)}
                />
              </View>
            }
          />
        ))}
      </ListCard>
    </Section>
  );
}

/** A number to compare a day with. People bring their own: the app never works one out for them. */
function DailyNumber() {
  const { preferences } = useAccount();
  const savePreferences = useSavePreferences();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const { daily_calories: daily } = preferences;
  const form = useForm({
    schema: dailySchema,
    initial: { daily: daily?.toString() ?? '' },
    describeError: requestErrorMessage('save your number'),
    onSubmit: async (values) => {
      await savePreferences.mutateAsync({
        daily_calories: values.daily === '' ? null : Number(values.daily),
      });
      toast(values.daily === '' ? 'Number removed' : 'Number saved');
      setOpen(false);
    },
  });
  return (
    <View style={styles.daily}>
      <Disclosure
        label="My daily number"
        value={daily ? `${formatCalories(daily)} calories` : 'None'}
        open={open}
        onToggle={() => setOpen(!open)}
      >
        <TextField
          label="Calories a day"
          hint="Optional. What fits you depends on your body and your health, so ask a doctor or dietitian if you're not sure."
          inputMode="numeric"
          value={form.values.daily}
          onChangeText={(value) => form.set('daily', value)}
          error={form.errors.daily ?? form.formError ?? undefined}
          onSubmitEditing={form.submit}
        />
        <Button
          variant="secondary"
          label="Save number"
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={form.submit}
          style={styles.start}
        />
      </Disclosure>
      <AppText variant="fine">
        Calories are estimates from the ingredients, a product&apos;s label or what you typed.
      </AppText>
      <Button variant="text" label="About nutrition" href="/nutrition" />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.md },
  add: { alignSelf: 'flex-start', marginTop: spacing.lg },
  end: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  amount: { flexShrink: 1, textAlign: 'right' },
  daily: { marginTop: spacing.xxl, gap: spacing.xs },
  start: { alignSelf: 'flex-start' },
});
