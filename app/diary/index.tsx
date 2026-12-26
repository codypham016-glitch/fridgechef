import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { ListCard, ListRow, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { DayBlock, DayTotalFigure } from '@/components/diary/day-total';
import { Measurements } from '@/components/diary/measurements';
import { Movement } from '@/components/diary/movement';
import { MyNumbers } from '@/components/diary/my-numbers';
import { QuickWays } from '@/components/diary/quick-ways';
import { Water } from '@/components/diary/water';
import { WeekStrip } from '@/components/diary/week-strip';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { measuresOf } from '@/features/diary/body';
import {
  averageDay,
  describeStreak,
  formatCalories,
  mealAt,
  mealTimes,
  totalOf,
  weekUpTo,
} from '@/features/diary/diary';
import { useDiaryStreak, useDiaryWeek } from '@/features/diary/queries';
import { useClose } from '@/hooks/use-close';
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
  const streak = describeStreak(useDiaryStreak(today).data ?? 0);
  const average = averageDay(week.data ?? []);
  const measures = measuresOf(preferences.measures);
  const entries = (week.data ?? []).filter((entry) => entry.eaten_on === asked);

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        What I ate
      </AppText>
      {streak && <AppText style={styles.streak}>{streak}</AppText>}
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
          {average && average.days > 1 && (
            <AppText variant="label" style={styles.average}>
              {`About ${formatCalories(average.calories)} calories a day, over the ${average.days} days you wrote down`}
            </AppText>
          )}
          <Section title={asked === today ? 'Today' : formatDate(asked, DAY)}>
            <DayBlock>
              {entries.length > 0 ? (
                <DayTotalFigure
                  total={totalOf(entries)}
                  daily={preferences.daily_calories}
                  targets={preferences}
                />
              ) : (
                <AppText>Nothing written down yet.</AppText>
              )}
              <QuickWays date={asked} meal={mealAt(new Date().getHours())} />
            </DayBlock>
          </Section>
          {mealTimes.map(({ value, label }) => (
            <Meal
              key={value}
              label={label}
              entries={entries.filter((entry) => entry.meal === value)}
            />
          ))}
          <Water day={asked} last={last} measures={measures} goal={preferences.daily_water_ml} />
          <Movement day={asked} />
          <Measurements day={asked} last={last} measures={measures} />
          <View style={styles.numbers}>
            <MyNumbers />
            <AppText variant="fine">
              Calories are estimates from the ingredients, the US Department of Agriculture, a
              product&apos;s label or what you typed.
            </AppText>
            <Button variant="text" label="About nutrition" href="/nutrition" />
          </View>
        </>
      )}
    </Screen>
  );
}

const DAY = { weekday: 'long', month: 'long', day: 'numeric' } as const;

function Meal({ label, entries }: { label: string; entries: readonly LogEntry[] }) {
  if (entries.length === 0) return null;
  const { calories } = totalOf(entries);
  return (
    <Section title={label} aside={<AppText variant="label">{formatCalories(calories)}</AppText>}>
      <ListCard label={label}>
        {entries.map((entry) => {
          const detail = [entry.portion, entry.is_estimate && 'amount estimated']
            .filter(Boolean)
            .join(', ');
          return (
            <ListRow
              key={entry.id}
              title={entry.title}
              href={{ pathname: '/diary/[id]', params: { id: entry.id } }}
              detail={detail !== '' && <AppText variant="fine">{detail}</AppText>}
              end={
                <AppText variant="label" style={styles.amount}>
                  {entry.calories === null
                    ? 'Not known'
                    : `${entry.is_partial ? 'at least ' : ''}${formatCalories(entry.calories)}`}
                </AppText>
              }
            />
          );
        })}
      </ListCard>
    </Section>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.md },
  streak: { marginTop: -spacing.sm, marginBottom: spacing.md },
  average: { marginTop: spacing.sm },
  amount: { textAlign: 'right' },
  numbers: { marginTop: spacing.xxl, gap: spacing.md },
});
