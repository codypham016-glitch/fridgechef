import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Chef } from '@/components/common/chef';
import { CheckRow } from '@/components/common/check-row';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { Grid } from '@/components/common/grid';
import { LoadingRows, Section } from '@/components/common/list';
import { TabScreen } from '@/components/common/tab-screen';
import { useToast } from '@/components/common/toast';
import { FoodToggle } from '@/components/inventory/food-toggles';
import { colors, radius, spacing } from '@/constants/theme';
import { toCheck } from '@/features/inventory/check';
import { storageLocationOptions } from '@/features/inventory/options';
import { useSetIngredientsUsed } from '@/features/inventory/queries';
import { chooseAisle } from '@/features/shopping/list';
import { useAddItem, useShoppingList, useStock } from '@/features/shopping/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useBusy, useRequestId } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import type { StockItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

/**
 * Half a minute in front of the fridge: tap what is gone, and the list is right again. The upkeep people
 * give up on, made as small as it gets.
 */
export default function CheckScreen() {
  const close = useClose('/kitchen');
  const toast = useToast();
  const mobile = useBreakpoint() === 'mobile';
  const stock = useStock();
  const list = useShoppingList();
  const setUsed = useSetIngredientsUsed();
  const addItem = useAddItem();
  const requests = useRequestId();
  const { busy, run } = useBusy();
  const [gone, setGone] = useState<readonly string[]>([]);
  const [buy, setBuy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const foods = toCheck(stock.data ?? []);
  const chosen = foods.filter(({ id }) => gone.includes(id));

  async function buyAgain(items: readonly StockItem[]) {
    const known = { list: list.data ?? [], purchases: [], stock: stock.data ?? [] };
    const listed = new Set(known.list.map((item) => item.ingredient_name.toLowerCase()));
    for (const { name } of items) {
      if (listed.has(name.toLowerCase())) continue;
      await addItem.mutateAsync({
        name,
        quantity: null,
        unit: null,
        aisle: chooseAisle(name, null, known),
        request: requests.idFor(name),
      });
    }
  }

  async function putBack(ids: readonly string[]) {
    try {
      await setUsed.mutateAsync({ ids, used: false });
      toast(`${pluralize(ids.length, 'thing')} back in your kitchen`);
    } catch {
      toast("We couldn't put those back. Add them again if you still have them.", {
        tone: 'error',
      });
    }
  }

  async function save() {
    setError(null);
    const ids = chosen.map(({ id }) => id);
    try {
      // The list first: once food is gone from here, trying again would no longer know what to buy.
      if (buy) await buyAgain(chosen);
      if (ids.length > 0) await setUsed.mutateAsync({ ids, used: true });
    } catch {
      setError(requestErrorMessage('update your kitchen')());
      return;
    }
    toast(
      ids.length > 0 ? `${pluralize(ids.length, 'thing')} cleared out` : 'Your kitchen is right',
      ids.length > 0 ? { action: { label: 'Undo', onPress: () => putBack(ids) } } : undefined,
    );
    close();
  }

  return (
    <TabScreen
      away
      room="kitchen"
      title="Fridge check"
      summary="Open the door and tap what's gone. Everything else stays."
      actions={<Button variant="secondary" label="Cancel" onPress={close} />}
      figure={!mobile && <Chef size={130} mood={chosen.length > 0 ? 'cheering' : 'happy'} />}
    >
      {stock.isPending ? (
        <LoadingRows count={6} />
      ) : stock.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load your kitchen')()}
          onRetry={() => stock.refetch()}
          retrying={stock.isFetching}
        />
      ) : foods.length === 0 ? (
        <EmptyState message="Nothing to check yet.">
          <Button label="Add food" href="/groceries" />
        </EmptyState>
      ) : (
        <>
          {storageLocationOptions.map(({ value, label }) => {
            const here = foods.filter((food) => food.storage_location === value);
            if (here.length === 0) return null;
            return (
              <Section key={value} title={label} space="lg">
                <Grid label={label}>
                  {here.map(({ id, name, category }) => (
                    <FoodToggle
                      key={id}
                      name={name}
                      category={category}
                      leaves
                      chosen={gone.includes(id)}
                      note={gone.includes(id) ? 'Gone' : null}
                      size={mobile ? 80 : 96}
                      onPress={() =>
                        setGone(
                          gone.includes(id) ? gone.filter((one) => one !== id) : [...gone, id],
                        )
                      }
                    />
                  ))}
                </Grid>
              </Section>
            );
          })}
          <View style={styles.end}>
            <AppText variant="heading" headingLevel={2} aria-live="polite">
              {chosen.length > 0 ? `${pluralize(chosen.length, 'thing')} gone` : 'All still here?'}
            </AppText>
            {chosen.length > 0 && (
              <CheckRow
                label="Put them on my shopping list"
                checked={buy}
                onPress={() => setBuy(!buy)}
              />
            )}
            {error && !busy && <ErrorNote>{error}</ErrorNote>}
            <Button
              label={chosen.length > 0 ? 'Clear them out' : 'Yes, all here'}
              loading={busy}
              loadingLabel="Saving"
              onPress={() => run(save)}
              style={styles.save}
            />
          </View>
        </>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  end: {
    marginTop: spacing.xxl,
    padding: spacing.xl,
    gap: spacing.md,
    borderRadius: radius.sheet,
    backgroundColor: colors.raised,
  },
  save: { alignSelf: 'flex-start' },
});
