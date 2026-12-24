import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { RecipeThumb } from '@/components/recipes/recipe-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { dayLabel, mealLabel, weekFrom, type WeekMatch } from '@/features/planner/week';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { PlannedMeal } from '@/services/planner';
import type { StockItem } from '@/services/shopping';
import type { DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

import { MealStatus } from './meal-status';

export type WeekViewProps = {
  start: DateKey;
  today: DateKey;
  planned: readonly PlannedMeal[];
  week: WeekMatch;
  stock: readonly StockItem[];
};

/** The week from top to bottom, for phones and tablets. A meal moves from its own page. */
export function WeekDays({ start, today, planned, week, stock }: WeekViewProps) {
  const wide = useBreakpoint() !== 'mobile';
  return (
    <View style={[styles.days, wide && styles.wide]}>
      {weekFrom(start).map((date) => {
        const meals = planned.filter((meal) => meal.scheduled_date === date);
        const over = date < today;
        return (
          <View key={date} style={wide && styles.half}>
            <Section title={dayLabel(date, today)} space="none">
              <ListCard label={dayLabel(date, today)}>
                {meals.map((meal) => (
                  <ListRow
                    key={meal.id}
                    title={meal.recipe.title}
                    href={{ pathname: '/plan/[id]', params: { id: meal.id } }}
                    start={<RecipeThumb recipe={meal.recipe} stock={stock} />}
                    detail={
                      <>
                        <AppText variant="fine">
                          {mealLabel(meal.meal_type)}, {pluralize(meal.servings, 'serving')}
                        </AppText>
                        <MealStatus meal={meal} match={week.meals.get(meal.id)} />
                      </>
                    }
                  />
                ))}
                {over ? (
                  meals.length === 0 && <ListRow title="Nothing planned" />
                ) : (
                  <ListRow
                    title="Add a meal"
                    href={{ pathname: '/plan/add', params: { date } }}
                    start={
                      <View style={styles.add}>
                        <Plus size={22} color={colors.forest} aria-hidden />
                      </View>
                    }
                  />
                )}
              </ListCard>
            </Section>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  days: { gap: spacing.md },
  wide: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
  half: { flexGrow: 1, flexBasis: '45%', maxWidth: '49%' },
  add: {
    width: 48,
    height: 48,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.forestTint,
  },
});
