import { AppText } from '@/components/common/app-text';
import { useAccount } from '@/features/auth/use-account';
import type { MealMatch } from '@/features/planner/week';
import { conflictsWith, describeMatch } from '@/features/recipes/browse';
import type { PlannedMeal } from '@/services/planner';

/** What matters most about a planned meal: an allergy first, then what is at home. */
export function MealStatus({ meal, match }: { meal: PlannedMeal; match: MealMatch | undefined }) {
  const { preferences } = useAccount();
  if (meal.cooked_at) {
    return (
      <AppText variant="label" color="forest">
        Cooked
      </AppText>
    );
  }
  const [conflict] = conflictsWith(meal.recipe, preferences);
  if (conflict) {
    return (
      <AppText variant="label" color="clay">
        Contains {conflict.found}
      </AppText>
    );
  }
  // Meals that are over have no match: the food is gone.
  if (!match) return null;
  return (
    <AppText variant="label" color={match.have === match.total ? 'forest' : 'inkSoft'}>
      {describeMatch(match)}
    </AppText>
  );
}
