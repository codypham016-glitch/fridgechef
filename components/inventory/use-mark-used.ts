import { useState } from 'react';

import { useToast } from '@/components/common/toast';
import { useSetIngredientUsed } from '@/features/inventory/queries';
import { isRescue } from '@/features/rescue/streak';
import type { Ingredient } from '@/services/inventory';
import { toDateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

/** Marks food as used up, then offers to put it back. */
export function useMarkUsed() {
  const toast = useToast();
  const setUsed = useSetIngredientUsed();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function putBack({ id, name }: Ingredient) {
    try {
      await setUsed.mutateAsync({ id, used: false });
      toast(`${name} is back in your kitchen`);
    } catch {
      toast(`We couldn't put ${name} back. Add it again if you still have it.`, { tone: 'error' });
    }
  }

  /** Resolves to whether it was saved. */
  async function markUsed(ingredient: Ingredient): Promise<boolean> {
    setError(null);
    setSavingId(ingredient.id);
    try {
      await setUsed.mutateAsync({ id: ingredient.id, used: true });
    } catch {
      setError(requestErrorMessage(`mark ${ingredient.name} as used`)());
      return false;
    } finally {
      setSavingId(null);
    }
    const inTime = isRescue(ingredient.expiration_date, toDateKey(new Date()));
    toast(`${ingredient.name} ${inTime ? 'used in time' : 'marked as used'}`, {
      action: { label: 'Undo', onPress: () => putBack(ingredient) },
    });
    return true;
  }

  return { markUsed, savingId, error, clearError: () => setError(null) };
}
