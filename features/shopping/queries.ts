import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { kitchenKey } from '@/features/inventory/queries';
import { deletePriceNote, fetchPriceNotes, savePriceNote } from '@/services/prices';
import {
  addSavedList,
  addShoppingItem,
  deleteSavedList,
  fetchPurchases,
  fetchSavedLists,
  fetchShoppingList,
  fetchStock,
  putAwayShopping,
  removeShoppingItem,
  restoreShoppingItem,
  saveShoppingList,
  setItemsCleared,
  updateShoppingItem,
  type PutAwayItem,
  type ShoppingItem,
  type ShoppingItemFields,
} from '@/services/shopping';
import { queryClient } from '@/services/query-client';
import { fetchInstacartReady } from '@/services/instacart';
import { fetchKrogerSales } from '@/services/kroger';
import { fetchStoresNear } from '@/services/stores';
import type { DateKey } from '@/utils/dates';

export const shoppingKey = ['shopping'] as const;
const listKey = [...shoppingKey, 'list'] as const;

export const useShoppingList = () => useQuery({ queryKey: listKey, queryFn: fetchShoppingList });

export const usePurchases = () =>
  useQuery({ queryKey: [...shoppingKey, 'purchases'], queryFn: fetchPurchases });

export const useSavedLists = () =>
  useQuery({ queryKey: [...shoppingKey, 'saved'], queryFn: fetchSavedLists });

/** Under kitchenKey, so any change to the kitchen refreshes it. */
export const useStock = () => useQuery({ queryKey: [...kitchenKey, 'stock'], queryFn: fetchStock });

function useShoppingMutation<Input, Result>(mutationFn: (input: Input) => Promise<Result>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: shoppingKey }),
  });
}

export const useAddItem = () => useShoppingMutation(addShoppingItem);

export const useUpdateItem = () =>
  useShoppingMutation((input: { id: string; fields: ShoppingItemFields }) =>
    updateShoppingItem(input.id, input.fields),
  );

export const useRemoveItem = () => useShoppingMutation(removeShoppingItem);

export const useRestoreItem = () => useShoppingMutation(restoreShoppingItem);

export const useSetItemsCleared = () =>
  useShoppingMutation((input: { ids: readonly string[]; cleared: boolean }) =>
    setItemsCleared(input.ids, input.cleared),
  );

export const useSaveList = () => useShoppingMutation(saveShoppingList);

export const useAddSavedList = () => useShoppingMutation(addSavedList);

export const useDeleteSavedList = () => useShoppingMutation(deleteSavedList);

/** What this person paid before, and where. The newest first. */
export const usePriceNotes = () =>
  useQuery({ queryKey: [...shoppingKey, 'prices'], queryFn: fetchPriceNotes });

export const useSavePrice = () => useShoppingMutation(savePriceNote);

export const useDeletePrice = () => useShoppingMutation(deletePriceNote);

/** Its key keeps it out of the copy on the device: where someone shops is not for later. */
export const useStoresNear = (zip: string | null) =>
  useQuery({
    queryKey: ['stores', zip],
    queryFn: () => fetchStoresNear(zip!),
    enabled: zip !== null,
    staleTime: 60 * 60 * 1000,
  });

/** What the nearest Kroger store has on sale. Never kept on the device: Kroger doesn't allow it. */
export const useKrogerSales = (zip: string | null, foods: readonly string[]) =>
  useQuery({
    queryKey: ['kroger-sales', zip, foods],
    queryFn: () => fetchKrogerSales(zip!, foods),
    enabled: zip !== null && foods.length > 0,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

/** Whether the list can be opened in Instacart. */
export const useInstacartReady = () =>
  useQuery({
    queryKey: ['instacart-ready'],
    queryFn: fetchInstacartReady,
    staleTime: 60 * 60 * 1000,
  });

const crossOffKey = [...shoppingKey, 'cross-off'] as const;

// Stores often have no signal, so this one change waits for a connection. It is kept on the device
// and sent later, even after the app was closed, which is why its function can't live in the hook.
queryClient.setMutationDefaults(crossOffKey, {
  networkMode: 'online',
  mutationFn: ({ id, bought }: { id: string; bought: boolean }) =>
    updateShoppingItem(id, { is_purchased: bought }),
  onSettled: () => {
    // Wait for the last of several quick taps, or a refresh would undo the ones still saving.
    if (queryClient.isMutating({ mutationKey: crossOffKey }) === 1) {
      return queryClient.invalidateQueries({ queryKey: listKey });
    }
  },
});

/** Crosses an item off, or puts it back. The page changes at once and is corrected if saving fails. */
export function useCrossOff() {
  const client = useQueryClient();
  const show = (id: string, bought: boolean) =>
    client.setQueryData<ShoppingItem[]>(listKey, (items) =>
      items?.map((item) => (item.id === id ? { ...item, is_purchased: bought } : item)),
    );
  return useMutation({
    mutationKey: crossOffKey,
    // One at a time, in order, so quick taps on the same item end on the last one.
    scope: { id: 'cross-off' },
    onMutate: async ({ id, bought }: { id: string; bought: boolean }) => {
      show(id, bought);
      // A list already on its way would undo the change.
      await client.cancelQueries({ queryKey: listKey });
      show(id, bought);
    },
    onError: (_error, { id, bought }) => show(id, !bought),
  });
}

export function usePutAway() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { items: readonly PutAwayItem[]; boughtOn: DateKey }) =>
      putAwayShopping(input.items, input.boughtOn),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: shoppingKey }),
        client.invalidateQueries({ queryKey: kitchenKey }),
      ]),
  });
}
