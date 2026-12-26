import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { mealAt, totalOf } from '@/features/diary/diary';
import { useDiaryWeek } from '@/features/diary/queries';
import type { DateKey } from '@/utils/dates';

import { DayTotalFigure } from './day-total';

/** The day so far. Before anything is written down it only offers to start. */
export function TodayEaten({ today }: { today: DateKey }) {
  const { daily_calories: daily } = useAccount().preferences;
  const { data } = useDiaryWeek(today);
  if (!data) return null;
  const entries = data.filter((entry) => entry.eaten_on === today);
  return (
    <Section
      title="Eaten today"
      space="none"
      aside={<Button variant="text" label="My week" subject="what I ate" href="/diary" />}
    >
      <View style={styles.day}>
        {entries.length > 0 ? (
          <DayTotalFigure total={totalOf(entries)} daily={daily} />
        ) : (
          <AppText>Keep track of calories, protein, carbs and fat, if you like to.</AppText>
        )}
        <Button
          variant="secondary"
          label="Add what I ate"
          href={{ pathname: '/diary/add', params: { meal: mealAt(new Date().getHours()) } }}
          style={styles.add}
        />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  day: { gap: spacing.md },
  add: { alignSelf: 'flex-start' },
});
