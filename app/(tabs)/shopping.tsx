import { useState } from 'react';
import BookMarked from 'lucide-react-native/icons/book-marked';
import Store from 'lucide-react-native/icons/store';
import Tag from 'lucide-react-native/icons/tag';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows, ListCard, ListRow, Section } from '@/components/common/list';
import { TabScreen } from '@/components/common/tab-screen';
import { useToast } from '@/components/common/toast';
import { AddChips } from '@/components/shopping/add-chips';
import { AddTiles } from '@/components/shopping/add-tiles';
import { AddLine } from '@/components/shopping/add-line';
import { ItemRow } from '@/components/shopping/item-row';
import { ShopOnInstacart } from '@/components/shopping/shop-on-instacart';
import { colors, spacing } from '@/constants/theme';
import { planStores } from '@/features/shopping/prices';
import { useAccount } from '@/features/auth/use-account';
import { staplesToBuy } from '@/features/inventory/starters';
import type { Entry } from '@/features/shopping/entry';
import {
  buyAgain,
  chooseAisle,
  describeStock,
  estimateCost,
  groupByAisle,
  suggestItems,
} from '@/features/shopping/list';
import { useChosenStore } from '@/features/shopping/chosen-store';
import {
  useAddItem,
  useCrossOff,
  usePriceNotes,
  usePurchases,
  useSetItemsCleared,
  useShoppingList,
  useStock,
  useStoresNear,
} from '@/features/shopping/queries';
import { nearbyStores } from '@/features/shopping/stores';
import { useZip } from '@/features/shopping/zip';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useBusy, useRequestId } from '@/hooks/use-busy';
import type { ShoppingItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

export default function ShoppingScreen() {
  const query = useShoppingList();
  const purchases = usePurchases().data ?? [];
  const stock = useStock().data ?? [];
  const list = query.data ?? [];
  const known = { list, purchases, stock };
  const size = useBreakpoint();
  // An empty list leaves the whole width to the things to add.
  const beside = size === 'desktop' && list.length > 0;
  const columns = beside || size === 'mobile' ? 3 : 6;

  const toast = useToast();
  const addItem = useAddItem();
  const requests = useRequestId();
  const crossOff = useCrossOff();
  const [error, setError] = useState<string | null>(null);

  async function add({ name, quantity, unit }: Entry): Promise<boolean> {
    setError(null);
    const wish = JSON.stringify([name, quantity, unit]);
    try {
      const aisle = chooseAisle(name, unit, known);
      await addItem.mutateAsync({ name, quantity, unit, aisle, request: requests.idFor(wish) });
      requests.done(wish);
    } catch {
      setError(requestErrorMessage(`add ${name}`)());
      return false;
    }
    toast(`${name} added`);
    return true;
  }

  function changeBought(item: ShoppingItem, bought: boolean) {
    setError(null);
    crossOff.mutate(
      { id: item.id, bought },
      { onError: () => setError(requestErrorMessage(`update ${item.ingredient_name}`)()) },
    );
  }

  const addName = (name: string) => add({ name, quantity: null, unit: null });
  const again = buyAgain(known);
  const staples = staplesToBuy(
    [
      ...list.map((item) => item.ingredient_name),
      ...stock.filter((item) => item.consumed_at === null).map((item) => item.name),
      ...again,
    ],
    beside ? 9 : 12,
  );
  const left = list.filter((item) => !item.is_purchased).length;
  return (
    <TabScreen
      room="shopping"
      title="Shopping"
      summary={list.length > 0 && (left > 0 ? `${pluralize(left, 'thing')} to buy` : 'All done')}
      actions={
        <Button
          variant="secondary"
          icon={<BookMarked size={20} color={colors.ink} aria-hidden />}
          label="Saved lists"
          href="/shopping/saved"
        />
      }
      tools={<AddLine suggest={(typed) => suggestItems(typed, known)} onAdd={add} />}
    >
      {error && (
        <View style={styles.error}>
          <ErrorNote>{error}</ErrorNote>
        </View>
      )}

      <Stores list={list} />
      <ShopOnInstacart list={list} />
      <View style={beside && styles.columns}>
        <View style={beside && styles.main}>
          {query.isPending ? (
            <View>
              <LoadingRows count={6} />
            </View>
          ) : query.isError && !query.data ? (
            <View>
              <ErrorState
                message={requestErrorMessage('load your list')()}
                onRetry={() => query.refetch()}
                retrying={query.isFetching}
              />
            </View>
          ) : list.length === 0 ? (
            <View>
              <EmptyState mood="sleepy" message="Write down what you need." />
            </View>
          ) : (
            <>
              {groupByAisle(list).map((aisle, index) => (
                <Section key={aisle.value} title={aisle.label} space={index === 0 ? 'none' : 'sm'}>
                  <ListCard label={aisle.label}>
                    {aisle.items.map((item) => (
                      <ItemRow
                        key={item.id}
                        item={item}
                        stock={describeStock(item.ingredient_name, stock)}
                        onCrossOff={(bought) => changeBought(item, bought)}
                      />
                    ))}
                  </ListCard>
                </Section>
              ))}
              <CompareStores />
              <Total list={list} />
              <CrossedOff items={list.filter((item) => item.is_purchased)} onError={setError} />
            </>
          )}
        </View>
        {!query.isPending && (
          <View style={beside ? styles.side : styles.below}>
            {again.length > 0 && (
              <Section title="Buy again" space="none">
                <AddChips label="Buy again" names={again} onAdd={addName} />
              </Section>
            )}
            {staples.length > 0 && (
              <Section title="Everyday things" space="none">
                <AddTiles
                  columns={columns}
                  label="Everyday things"
                  names={staples}
                  onAdd={addName}
                />
                <Button
                  variant="secondary"
                  label="Browse all groceries"
                  href={{ pathname: '/groceries', params: { to: 'shopping' } }}
                  style={styles.browse}
                />
              </Section>
            )}
          </View>
        )}
      </View>
    </TabScreen>
  );
}

/** The way to deals and to prices. Always at the top, also when the list is empty. */
function Stores({ list }: { list: readonly ShoppingItem[] }) {
  const { stores } = planStores(list, usePriceNotes().data ?? []);
  const priced = stores.reduce((sum, { items }) => sum + items.length, 0);
  const { zip } = useZip();
  const { data } = useStoresNear(zip);
  const names = data
    ? nearbyStores(data)
        .slice(0, 3)
        .map(({ name }) => name)
    : [];
  return (
    <View style={styles.deals}>
      <ListCard label="Stores">
        <ListRow
          title="Deals near you"
          href="/shopping/deals"
          start={<Tag size={24} color={colors.leaf} aria-hidden />}
          detail={
            <AppText variant="fine">
              {names.length > 0
                ? `This week at ${names.join(', ')} and more.`
                : "This week's ads from every grocery store around you."}
            </AppText>
          }
        />
        <ListRow
          title="Where to buy"
          href="/shopping/prices"
          start={<Store size={24} color={colors.leaf} aria-hidden />}
          detail={
            <AppText variant="fine">
              {priced > 0
                ? `You know the cheapest store for ${priced} of ${pluralize(list.length, 'thing')}.`
                : 'Write down what you pay, and see which store was cheapest.'}
            </AppText>
          }
        />
      </ListCard>
    </View>
  );
}

/** Opens what the list costs at each store. */
function CompareStores() {
  const { store } = useChosenStore();
  return (
    <View style={styles.total}>
      <ListCard label="Compare stores">
        <ListRow
          title={store ? `Shopping at ${store}` : 'Compare stores'}
          href="/shopping/compare"
          detail={
            <AppText variant="fine">
              {store
                ? 'Compare the cost again, or pick another store.'
                : 'What this list costs at each store.'}
            </AppText>
          }
        />
      </ListCard>
    </View>
  );
}

/** Only what people estimated themselves. */
function Total({ list }: { list: readonly ShoppingItem[] }) {
  const budget = useAccount().profile.weekly_budget;
  const cost = estimateCost(list, budget);
  if (!cost) return null;
  const notes = [
    cost.missing > 0 && `Leaves out ${pluralize(cost.missing, 'item')} without an estimate.`,
    cost.left !== null &&
      (cost.left >= 0
        ? `${cost.left.toFixed(2)} left of your weekly budget.`
        : `${(-cost.left).toFixed(2)} over your weekly budget.`),
  ].filter(Boolean);
  return (
    <View style={styles.total}>
      <ListCard label="Estimated cost">
        <ListRow
          title="Estimated cost"
          detail={notes.length > 0 && <AppText variant="fine">{notes.join(' ')}</AppText>}
          end={<AppText variant="label">{cost.total.toFixed(2)}</AppText>}
        />
      </ListCard>
    </View>
  );
}

function CrossedOff(props: {
  items: readonly ShoppingItem[];
  onError: (message: string | null) => void;
}) {
  const toast = useToast();
  const setCleared = useSetItemsCleared();
  const { busy, run } = useBusy();
  if (props.items.length === 0) return null;
  const ids = props.items.map((item) => item.id);
  const count = pluralize(ids.length, 'item');

  async function putBack() {
    try {
      await setCleared.mutateAsync({ ids, cleared: false });
      toast(`${count} back on your list`);
    } catch {
      toast(`We couldn't put ${count} back.`, { tone: 'error' });
    }
  }

  async function clear() {
    props.onError(null);
    try {
      await setCleared.mutateAsync({ ids, cleared: true });
      toast(`${count} cleared`, { action: { label: 'Undo', onPress: putBack } });
    } catch {
      props.onError(requestErrorMessage('clear those items')());
    }
  }

  return (
    <View style={styles.crossedOff}>
      <Button variant="secondary" label={`Put away ${count}`} href="/shopping/put-away" />
      <Button variant="text" label="Write down prices" href="/shopping/prices" />
      <Button
        variant="text"
        label="Clear crossed off"
        loading={busy}
        loadingLabel="Clearing"
        onPress={() => run(clear)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: spacing.xxl },
  main: { flex: 3, minWidth: 0 },
  side: { flex: 2, minWidth: 0, gap: spacing.xl },
  below: { marginTop: spacing.xl, gap: spacing.xl },
  deals: { marginBottom: spacing.xl },
  error: { marginBottom: spacing.lg },
  browse: { alignSelf: 'flex-start', marginTop: spacing.lg },
  total: { marginTop: spacing.xl },
  crossedOff: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
  },
});
