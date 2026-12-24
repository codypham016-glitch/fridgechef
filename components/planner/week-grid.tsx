import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { useToast } from '@/components/common/toast';
import { Touchable } from '@/components/common/touchable';
import { RecipeThumb } from '@/components/recipes/recipe-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { useMoveMeal } from '@/features/planner/queries';
import { dayLabel, mealTypes, weekFrom, type MealMatch, type Slot } from '@/features/planner/week';
import { useDragSource, useDropTarget } from '@/hooks/use-drag';
import { AlreadyPlannedError, type PlannedMeal } from '@/services/planner';
import type { StockItem } from '@/services/shopping';
import { formatDate, type DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

import { MealStatus } from './meal-status';
import type { WeekViewProps } from './week-days';

/** The week as a calendar, for wide screens. Meals can be dragged to another day or meal. */
export function WeekGrid({ start, today, planned, week, stock }: WeekViewProps) {
  const move = useMoveMeal();
  const toast = useToast();
  const days = weekFrom(start);

  async function drop(id: string, to: Slot) {
    const meal = planned.find((item) => item.id === id);
    if (!meal || (meal.scheduled_date === to.date && meal.meal_type === to.meal)) return;
    try {
      await move.mutateAsync({ id, place: { scheduled_date: to.date, meal_type: to.meal } });
    } catch (error) {
      toast(
        error instanceof AlreadyPlannedError
          ? `${meal.recipe.title} is already planned there`
          : requestErrorMessage('move this meal')(),
        { tone: 'error' },
      );
      return;
    }
    toast(`Moved to ${dayLabel(to.date, today)}`);
  }

  return (
    <View style={styles.grid}>
      <View style={styles.row} aria-hidden>
        {days.map((date) => (
          <View key={date} style={styles.day}>
            <AppText variant="strong" color={date === today ? 'forest' : 'ink'}>
              {date === today ? 'Today' : formatDate(date, { weekday: 'short' })}
            </AppText>
            <AppText variant="fine">{formatDate(date, { month: 'short', day: 'numeric' })}</AppText>
          </View>
        ))}
      </View>
      {mealTypes.map(({ value, label }) => (
        <View key={value} role="list" aria-label={label} style={styles.row}>
          {days.map((date) => (
            <Cell
              key={date}
              slot={{ date, meal: value }}
              name={`${label}, ${dayLabel(date, today)}`}
              label={label}
              today={today}
              meals={planned.filter(
                (meal) => meal.scheduled_date === date && meal.meal_type === value,
              )}
              matches={week.meals}
              stock={stock}
              onDrop={drop}
            />
          ))}
        </View>
      ))}
      {planned.length > 0 && (
        <AppText variant="fine">Drag a meal to move it, or open it to change the day.</AppText>
      )}
    </View>
  );
}

function Cell(props: {
  slot: Slot;
  name: string;
  label: string;
  today: DateKey;
  meals: readonly PlannedMeal[];
  matches: ReadonlyMap<string, MealMatch>;
  stock: readonly StockItem[];
  onDrop: (id: string, to: Slot) => void;
}) {
  const { slot, name, meals } = props;
  const over = slot.date < props.today;
  const { ref, over: hovering } = useDropTarget((id) => props.onDrop(id, slot), !over);
  return (
    <View
      ref={ref}
      role="listitem"
      aria-label={name}
      style={[styles.cell, hovering && styles.target]}
    >
      {meals.map((meal) => (
        <Meal
          key={meal.id}
          meal={meal}
          name={name}
          match={props.matches.get(meal.id)}
          stock={props.stock}
        />
      ))}
      {meals.length === 0 && over && <AppText variant="fine">{props.label}</AppText>}
      {meals.length === 0 && !over && (
        <Touchable
          href={{ pathname: '/plan/add', params: { date: slot.date, meal: slot.meal } }}
          accessibilityLabel={`Add ${name}`}
          baseStyle={styles.add}
          hoverStyle={styles.addActive}
          pressedStyle={styles.addActive}
        >
          <Plus size={18} color={colors.forest} aria-hidden />
          <AppText variant="label">{props.label}</AppText>
        </Touchable>
      )}
    </View>
  );
}

function Meal(props: {
  meal: PlannedMeal;
  name: string;
  match: MealMatch | undefined;
  stock: readonly StockItem[];
}) {
  const { meal } = props;
  const source = useDragSource(meal.id);
  return (
    <View ref={source} role="presentation" style={styles.meal}>
      <Touchable
        href={{ pathname: '/plan/[id]', params: { id: meal.id } }}
        baseStyle={styles.link}
        hoverStyle={styles.linkActive}
        pressedStyle={styles.linkActive}
      >
        <RecipeThumb recipe={meal.recipe} stock={props.stock} />
        <AppText variant="strong" style={styles.title}>
          {meal.recipe.title}
        </AppText>
        <MealStatus meal={meal} match={props.match} />
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  day: { flex: 1, minWidth: 0, paddingHorizontal: spacing.xs },
  cell: {
    flex: 1,
    minWidth: 0,
    minHeight: 104,
    gap: spacing.xs,
    borderRadius: radius.control,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  target: { borderColor: colors.forest, backgroundColor: colors.forestTint },
  add: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.control,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.edge,
  },
  addActive: { backgroundColor: colors.raised },
  meal: { flexGrow: 1 },
  link: {
    flexGrow: 1,
    padding: spacing.sm,
    gap: spacing.xs,
    borderRadius: radius.control,
    backgroundColor: colors.raised,
  },
  linkActive: { opacity: 0.9 },
  title: { fontSize: 15, lineHeight: 19 },
});
