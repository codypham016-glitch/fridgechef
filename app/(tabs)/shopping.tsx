import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { BlankLines, LedgerList, LedgerRow, Section } from '@/components/common/ledger';
import { Screen } from '@/components/common/screen';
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
import { useBusy } from '@/hooks/use-busy';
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
  const crossOff = useCrossOff();
  const [error, setError] = useState<string | null>(null);

  async function add({ name, quantity, unit }: Entry): Promise<boolean> {
    setError(null);
    try {
      const aisle = chooseAisle(name, unit, known);
      await addItem.mutateAsync({ name, quantity, unit, aisle });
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
  return (
    <Screen>
      <AppText variant="mono" headingLevel={1} style={styles.heading}>
        Shopping list
      </AppText>
      <AddLine suggest={(typed) => suggestItems(typed, known)} onAdd={add} />
      {error && (
        <View style={styles.error}>
          <ErrorNote>{error}</ErrorNote>
        </View>
      )}

      {query.isPending ? (
        <View style={styles.lines}>
          <BlankLines count={6} loading />
        </View>
      ) : query.isError && !query.data ? (
        <View style={styles.lines}>
          <ErrorState
            message={requestErrorMessage('load your list')()}
            onRetry={() => query.refetch()}
            retrying={query.isFetching}
          />
        </View>
      ) : list.length === 0 ? (
        <View style={styles.lines}>
          <EmptyState message="Write down what you need." />
          <BlankLines count={4} />
        </View>
      ) : (
        <>
          {groupByAisle(list).map((aisle, index) => (
            <Section key={aisle.value} title={aisle.label} space={index === 0 ? 'lg' : 'xl'}>
              <LedgerList label={aisle.label}>
                {aisle.items.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    stock={describeStock(item.ingredient_name, stock)}
                    onCrossOff={(bought) => changeBought(item, bought)}
                  />
                ))}
              </LedgerList>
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
      <Button variant="text" label="Saved lists" href="/shopping/saved" style={styles.saved} />
    </Screen>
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
      <LedgerList label="Estimated cost">
        <LedgerRow
          title="Estimated cost"
          detail={notes.length > 0 && <AppText variant="fine">{notes.join(' ')}</AppText>}
          end={<AppText variant="mono">{cost.total.toFixed(2)}</AppText>}
        />
      </LedgerList>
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
  heading: { marginBottom: spacing.md },
  error: { marginTop: spacing.md },
  lines: { marginTop: spacing.lg },
  total: { marginTop: spacing.xl },
  crossedOff: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
  },
  saved: { marginTop: spacing.xl },
});
