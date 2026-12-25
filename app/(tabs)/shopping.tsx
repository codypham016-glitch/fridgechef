import { useState } from 'react';
import BookMarked from 'lucide-react-native/icons/book-marked';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { IconButton } from '@/components/common/icon-button';
import { LoadingRows, ListCard, ListRow, Section } from '@/components/common/list';
import { TabScreen } from '@/components/common/tab-screen';
import { useToast } from '@/components/common/toast';
import { AddChips } from '@/components/shopping/add-chips';
import { AddLine } from '@/components/shopping/add-line';
import { ItemRow } from '@/components/shopping/item-row';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import type { Entry } from '@/features/shopping/entry';
import {
  buyAgain,
  chooseAisle,
  describeStock,
  estimateCost,
  groupByAisle,
  suggestItems,
} from '@/features/shopping/list';
import {
  useAddItem,
  useCrossOff,
  usePurchases,
  useSetItemsCleared,
  useShoppingList,
  useStock,
} from '@/features/shopping/queries';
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

  const again = buyAgain(known);
  const left = list.filter((item) => !item.is_purchased).length;
  return (
    <TabScreen
      title="Shopping list"
      summary={list.length > 0 && (left > 0 ? `${pluralize(left, 'thing')} to buy` : 'All done')}
      actions={<IconButton onHeader icon={BookMarked} label="Saved lists" href="/shopping/saved" />}
      tools={<AddLine suggest={(typed) => suggestItems(typed, known)} onAdd={add} />}
    >
      {error && (
        <View style={styles.error}>
          <ErrorNote>{error}</ErrorNote>
        </View>
      )}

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
          <Total list={list} />
          <CrossedOff items={list.filter((item) => item.is_purchased)} onError={setError} />
        </>
      )}

      {again.length > 0 && !query.isPending && (
        <Section title="Buy again" space="xxl">
          <AddChips
            label="Buy again"
            names={again}
            onAdd={(name) => add({ name, quantity: null, unit: null })}
          />
        </Section>
      )}
    </TabScreen>
  );
}

/** Only what people estimated themselves. The app has no source of real prices. */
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
  error: { marginBottom: spacing.lg },
  total: { marginTop: spacing.xl },
  crossedOff: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
  },
});
