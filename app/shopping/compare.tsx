import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { AboutPrices } from '@/components/shopping/about-prices';
import { StoreChoice } from '@/components/shopping/store-choice';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { matchRecipe, toShopping } from '@/features/recipes/match';
import { useAddMissing, useRecipe } from '@/features/recipes/queries';
import { useChosenStore } from '@/features/shopping/chosen-store';
import { compareStores, costAt, type Need } from '@/features/shopping/meal-cost';
import { storeKey } from '@/features/shopping/prices';
import {
  usePriceNotes,
  usePurchases,
  useShoppingList,
  useStock,
  useStoresNear,
} from '@/features/shopping/queries';
import { nearbyStores } from '@/features/shopping/stores';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { readDraft } from '@/services/drafts';
import type { MissingItem } from '@/services/recipes';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

const NEARBY = 5;

/** What is missing for a recipe, or the whole list, at each store. Then one store and its list. */
export default function CompareStoresScreen() {
  const params = useLocalSearchParams<{ recipe?: string; servings?: string }>();
  const close = useClose('/shopping');
  const { today } = useNow();
  const { preferences } = useAccount();
  const recipe = useRecipe(params.recipe ?? '');
  const stock = useStock();
  const list = useShoppingList();
  const notes = usePriceNotes();
  const purchases = usePurchases();
  const forRecipe = params.recipe !== undefined;

  const queries = [stock, list, notes, ...(forRecipe ? [recipe] : [])];
  const failed = queries.filter((query) => query.isLoadingError);
  const ready = stock.data && list.data && notes.data && (!forRecipe || recipe.data);

  let needs: Need[] = [];
  let toAdd: MissingItem[] = [];
  if (ready && forRecipe) {
    const servings = Number(params.servings);
    const { missing } = matchRecipe(
      recipe.data!,
      stock.data!,
      today,
      servings >= 1 && servings <= 20 ? servings : recipe.data!.servings,
      preferences.always_home,
    );
    needs = missing.map((item) => ({
      name: item.ingredient_name,
      quantity: item.needed === null ? null : item.needed - (item.atHome ?? 0),
      unit: item.unit,
    }));
    toAdd = toShopping(missing, {
      list: list.data!,
      purchases: purchases.data ?? [],
      stock: stock.data!,
    });
  } else if (ready) {
    needs = list
      .data!.filter((item) => !item.is_purchased)
      .map((item) => ({ name: item.ingredient_name, quantity: item.quantity, unit: item.unit }));
  }

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Compare stores
      </AppText>
      {failed.length > 0 ? (
        <ErrorState
          message={requestErrorMessage('load your prices')()}
          onRetry={() => failed.forEach((query) => query.refetch())}
          retrying={failed.some((query) => query.isFetching)}
        />
      ) : !ready ? (
        forRecipe && recipe.data === null ? (
          <AppText>This recipe is gone.</AppText>
        ) : (
          <LoadingRows count={5} />
        )
      ) : needs.length === 0 ? (
        <EmptyState
          mood="happy"
          message={forRecipe ? 'You have everything for this.' : 'Nothing left to buy.'}
        />
      ) : (
        <>
          <AppText>
            {pluralize(needs.length, 'thing')} to buy
            {forRecipe ? ` for ${recipe.data!.title.toLowerCase()}` : ' from your list'}.
          </AppText>
          <Compare
            needs={needs}
            notes={notes.data!}
            toAdd={toAdd}
            title={recipe.data?.title ?? null}
          />
        </>
      )}
    </Screen>
  );
}

function Compare(props: {
  needs: readonly Need[];
  notes: NonNullable<ReturnType<typeof usePriceNotes>['data']>;
  toAdd: readonly MissingItem[];
  title: string | null;
}) {
  const { needs, notes, toAdd } = props;
  const router = useRouter();
  const toast = useToast();
  const add = useAddMissing();
  const { busy, run } = useBusy();
  const { store: chosen, choose } = useChosenStore();
  const comparison = compareStores(needs, notes);
  const near = useNearby(comparison.stores.map(({ store }) => storeKey(store!)));
  const [picked, setPicked] = useState<string | undefined>();

  const known = [
    ...comparison.stores,
    ...near.map(({ name }) => costAt(name, needs, notes)),
    comparison.anywhere,
  ];
  const wanted = picked ?? chosen ?? comparison.stores[0]?.store ?? '';
  // Falls back to "any store" when the store isn't offered here.
  const current =
    known.find(({ store }) => storeKey(store ?? '') === storeKey(wanted)) ?? comparison.anywhere;

  async function makeList() {
    try {
      if (toAdd.length > 0) await add.mutateAsync(toAdd);
    } catch {
      return;
    }
    await choose(current.store);
    toast(current.store ? `Your list is ready for ${current.store}` : 'Your list is ready');
    router.navigate('/shopping');
  }

  return (
    <>
      <View role="radiogroup" aria-label="Stores" style={styles.stores}>
        {known.map((cost) => (
          <StoreChoice
            key={cost.store ?? ''}
            cost={cost}
            chosen={cost === current}
            offers={near.find(({ name }) => name === cost.store)?.offers ?? null}
            cheapest={
              cost.store !== null && cost.store === comparison.cheapest?.store
                ? comparison.cheapest
                : null
            }
            onChoose={() => setPicked(cost.store ?? '')}
          />
        ))}
      </View>
      {add.isError && <ErrorNote>{requestErrorMessage('make this list')()}</ErrorNote>}
      <View style={styles.actions}>
        <Button
          label={current.store ? `Make my list for ${current.store}` : 'Make my list'}
          loading={busy}
          loadingLabel="Making your list"
          onPress={() => run(makeList)}
        />
        <Button variant="text" label="Find stores near me" href="/shopping/prices" />
      </View>
      <Section title="About these prices">
        <AboutPrices />
      </Section>
    </>
  );
}

/** The closest stores this person has no prices for, when they looked up a ZIP code before. */
function useNearby(priced: readonly string[]) {
  const [zip, setZip] = useState<string | null>(null);
  useEffect(() => {
    let current = true;
    void readDraft('zip').then((kept) => {
      if (current && typeof kept === 'string' && /^\d{5}$/.test(kept)) setZip(kept);
    });
    return () => {
      current = false;
    };
  }, []);
  const { data } = useStoresNear(zip);
  return (data ? nearbyStores(data) : [])
    .filter(({ name }) => !priced.includes(storeKey(name)))
    .slice(0, NEARBY);
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.xs },
  stores: { marginTop: spacing.xl, gap: spacing.md },
  actions: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.lg,
  },
});
