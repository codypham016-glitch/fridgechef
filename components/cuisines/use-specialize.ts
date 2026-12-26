import { useToast } from '@/components/common/toast';
import { useAccount, useSavePreferences } from '@/features/auth/use-account';
import { useBusy } from '@/hooks/use-busy';
import { requestErrorMessage } from '@/utils/errors';

import { toggleCuisine } from '@/features/cuisines/cuisines';

/** Choosing a cuisine to specialize in, or letting it go. */
export function useSpecialize(label: string) {
  const { preferences } = useAccount();
  const save = useSavePreferences();
  const toast = useToast();
  const { busy, run } = useBusy();
  const chosen = preferences.favorite_cuisines.includes(label);

  async function toggle() {
    try {
      await save.mutateAsync({
        favorite_cuisines: toggleCuisine(preferences.favorite_cuisines, label),
      });
    } catch {
      toast(requestErrorMessage('save your cuisines')(), { tone: 'error' });
      return;
    }
    toast(chosen ? `${label} is off your list` : `${label} dishes come first now`);
  }

  return { chosen, busy, toggle: () => run(toggle) };
}
