import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { RecipeThumb } from '@/components/recipes/recipe-picture';
import { countFoods } from '@/features/nutrition/week';
import { useAccount } from '@/features/auth/use-account';
import { usePlan } from '@/features/planner/queries';
import { dayLabel, matchWeek, mealLabel } from '@/features/planner/week';
import { useStock } from '@/features/shopping/queries';
import type { DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

import { MealStatus } from './meal-status';

const VISIBLE = 3;

/** The next few planned meals. Says nothing while loading or offline: the week itself does. */
export function ComingMeals({ today }: { today: DateKey }) {
  const plan = usePlan(today);
  const stock = useStock();
  const { always_home } = useAccount().preferences;
  if (!plan.data || !stock.data) return null;
  const { meals } = matchWeek(plan.data, stock.data, today, always_home);
  const coming = plan.data.filter((meal) => !meal.cooked_at);
  return (
    <Section
      title="Coming up"
      space="none"
      aside={
        <Button
          variant="text"
          label="My week"
          href={{ pathname: '/recipes', params: { section: 'week' } }}
        />
      }
    >
      <ListCard label="Coming up">
        {coming.length === 0 && (
          <ListRow
            title="Plan your next meal"
            href={{ pathname: '/recipes', params: { section: 'week' } }}
          />
        )}
        {coming.slice(0, VISIBLE).map((meal) => (
          <ListRow
            key={meal.id}
            title={meal.recipe.title}
            href={{ pathname: '/plan/[id]', params: { id: meal.id } }}
            start={<RecipeThumb recipe={meal.recipe} stock={stock.data} />}
            detail={
              <>
                <AppText variant="fine">
                  {dayLabel(meal.scheduled_date, today)}, {mealLabel(meal.meal_type).toLowerCase()}
                </AppText>
                <MealStatus meal={meal} match={meals.get(meal.id)} />
              </>
            }
          />
        ))}
        {plan.data.length > 0 && (
          <ListRow
            title="Nutrition insights"
            detail={
              <AppText variant="fine">
                {pluralize(countFoods(plan.data), 'different food')} in the next seven days
              </AppText>
            }
            href={{ pathname: '/recipes', params: { section: 'week', insights: 'open' } }}
          />
        )}
      </ListCard>
    </Section>
  );
}
