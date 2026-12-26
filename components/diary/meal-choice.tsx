import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ChoiceChips } from '@/components/common/choice-chips';
import { spacing } from '@/constants/theme';
import { isMealTime, mealAt, mealTimes } from '@/features/diary/diary';
import { useNow } from '@/hooks/use-now';
import type { MealTime } from '@/services/food-log';
import { formatDate, isDateKey, type DateKey } from '@/utils/dates';

/** The day and meal something is written down for, from the link that opened the screen. */
export function useDayAndMeal(params: { date?: string; meal?: string }, usual?: MealTime) {
  const { today } = useNow();
  const [chosen, setMeal] = useState<MealTime | null>(isMealTime(params.meal) ? params.meal : null);
  const { date } = params;
  return {
    date: date && isDateKey(date) && date <= today ? date : today,
    meal: chosen ?? usual ?? mealAt(new Date().getHours()),
    setMeal,
  };
}

export const MealChips = (props: { meal: MealTime; onChange: (meal: MealTime) => void }) => (
  <ChoiceChips
    hideLabel
    label="Meal"
    options={mealTimes.map(({ value, label }) => ({
      value,
      label: value === 'snack' ? 'Snack' : label,
    }))}
    value={props.meal}
    onChange={props.onChange}
  />
);

/** Only says something on a day that isn't today. */
export function OtherDay({ date }: { date: DateKey }) {
  const { today } = useNow();
  if (date === today) return null;
  return (
    <AppText style={styles.day}>
      {formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' })}
    </AppText>
  );
}

const styles = StyleSheet.create({ day: { marginTop: spacing.xs } });
