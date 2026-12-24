import CalendarDays from 'lucide-react-native/icons/calendar-days';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { EmptyState, ErrorState, Skeleton } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { colors, spacing } from '@/constants/theme';
import { useUpcomingMeals } from '@/features/dashboard/queries';
import type { MealType } from '@/services/dashboard';
import { daysBetween, formatDate, type DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

const VISIBLE_MEALS = 4;

const mealLabels: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

function dayLabel(date: DateKey, today: DateKey) {
  const days = daysBetween(today, date);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return formatDate(date, { weekday: 'long' });
}

export function UpcomingMeals({ today }: { today: DateKey }) {
  const meals = useUpcomingMeals(today);
  return (
    <Panel title="This week's meals" link={{ label: 'Meal planner', href: '/planner' }}>
      {meals.isPending ? (
        <Skeleton height={140} />
      ) : meals.isError ? (
        <ErrorState
          message={requestErrorMessage('load your meals')()}
          onRetry={() => meals.refetch()}
          retrying={meals.isFetching}
        />
      ) : meals.data.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No meals planned"
          message="The next seven days of meals go here."
        />
      ) : (
        <View role="list">
          {meals.data.slice(0, VISIBLE_MEALS).map((meal) => (
            <View role="listitem" key={meal.id} style={styles.meal}>
              <View style={styles.when}>
                <AppText variant="label">{dayLabel(meal.scheduledDate, today)}</AppText>
                <AppText variant="caption" color="inkMuted">
                  {mealLabels[meal.mealType]}
                </AppText>
              </View>
              <AppText style={styles.title}>{meal.title}</AppText>
            </View>
          ))}
        </View>
      )}
    </Panel>
  );
}

const styles = StyleSheet.create({
  meal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  when: { width: 96 },
  title: { flex: 1 },
});
