import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { kitchenKey } from '@/features/inventory/queries';
import { planKey } from '@/features/planner/queries';
import { useKeepRecipe } from '@/features/recipes/queries';
import { AiError } from '@/services/ai';
import {
  askCookingHelp,
  fetchCookedMeals,
  finishCooking,
  type CookingQuestion,
  type FinishedMeal,
} from '@/services/cooking';
import { requestErrorMessage } from '@/utils/errors';

const cookedKey = ['cooked'] as const;

export const useCookedMeals = () => useQuery({ queryKey: cookedKey, queryFn: fetchCookedMeals });

export function useFinishCooking() {
  const client = useQueryClient();
  const keep = useKeepRecipe();
  return useMutation({
    mutationFn: async (meal: FinishedMeal) => {
      await keep(meal.recipeId);
      await finishCooking(meal);
    },
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: kitchenKey }),
        client.invalidateQueries({ queryKey: planKey }),
        client.invalidateQueries({ queryKey: cookedKey }),
      ]),
  });
}

export function useAskHelp() {
  const keep = useKeepRecipe();
  return useMutation({
    mutationFn: async (question: CookingQuestion) => {
      await keep(question.recipe_id);
      return askCookingHelp(question);
    },
  });
}

export function helpErrorMessage(error: unknown): string {
  switch (error instanceof AiError ? error.code : null) {
    case 'ai_not_allowed':
      return 'AI features are off. You can turn them on in Profile.';
    case 'ai_daily_limit':
      return "You've reached today's limit for questions. Try again tomorrow.";
    case 'ai_too_fast':
      return 'Too many questions at once. Wait a minute and try again.';
    case 'ai_no_answer':
      return 'No useful answer came back. Try asking it another way.';
    case 'recipe_gone':
      return 'This recipe made room for newer ones, so questions about it no longer work.';
    case 'ai_unavailable':
      return "Questions aren't working right now. The recipe still is.";
    default:
      return requestErrorMessage('answer that')();
  }
}
