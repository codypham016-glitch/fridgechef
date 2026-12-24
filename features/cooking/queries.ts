import { useMutation, useQueryClient } from '@tanstack/react-query';

import { kitchenKey } from '@/features/inventory/queries';
import { planKey } from '@/features/planner/queries';
import { AiError } from '@/services/ai';
import { askCookingHelp, finishCooking } from '@/services/cooking';
import { requestErrorMessage } from '@/utils/errors';

export function useFinishCooking() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: finishCooking,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: kitchenKey }),
        client.invalidateQueries({ queryKey: planKey }),
      ]),
  });
}

export const useAskHelp = () => useMutation({ mutationFn: askCookingHelp });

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
