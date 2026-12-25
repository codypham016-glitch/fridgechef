import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { DateField } from '@/components/common/date-field';
import { Disclosure } from '@/components/common/disclosure';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { storageLocationOptions, storageLocations } from '@/features/inventory/options';
import { formatQuantity } from '@/features/inventory/quantity';
import { suggestPlace } from '@/features/shopping/list';
import { usePutAway, useShoppingList, useStock } from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { StorageLocation } from '@/services/inventory';
import type { PutAwayItem, ShoppingItem, StockItem } from '@/services/shopping';
import { formatDay } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

const NOWHERE = 'none';
const NOWHERE_LABEL = 'Not in Kitchen';
const placeOptions = [
  ...storageLocationOptions,
  { value: NOWHERE, label: NOWHERE_LABEL },
] as const satisfies readonly { value: StorageLocation | typeof NOWHERE; label: string }[];

export default function PutAwayScreen() {
  const list = useShoppingList();
  const stock = useStock();
  const close = useClose('/shopping');
  const bought = list.data?.filter((item) => item.is_purchased);
  // Kept, so the page stays put while it closes after the items leave the list.
  const [items, setItems] = useState<ShoppingItem[] | null>(null);
  if (!items && bought && bought.length > 0 && !stock.isPending) setItems(bought);

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Put away
      </AppText>
      {items ? (
        <PutAwayForm items={items} stock={stock.data ?? []} onDone={close} />
      ) : list.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load your list')()}
          onRetry={() => list.refetch()}
          retrying={list.isFetching}
        />
      ) : bought?.length === 0 ? (
        <>
          <AppText>Cross off what you bought first.</AppText>
          <Button label="Go to Shopping" href="/shopping" replace style={styles.start} />
        </>
      ) : (
        <LoadingRows count={5} />
      )}
    </Screen>
  );
}

function PutAwayForm(props: {
  items: readonly ShoppingItem[];
  stock: readonly StockItem[];
  onDone: () => void;
}) {
  const { today } = useNow();
  const toast = useToast();
  const putAway = usePutAway();
  const { busy, run } = useBusy();
  const [openId, setOpenId] = useState<string | null>(null);
  const [plan, setPlan] = useState<readonly PutAwayItem[]>(() =>
    props.items.map((item) => ({ id: item.id, date: null, ...suggestPlace(item, props.stock) })),
  );
  const change = (id: string, changes: Partial<PutAwayItem>) =>
    setPlan((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry)),
    );

  async function save() {
    try {
      // Only food that is kept has a date.
      const items = plan.map((entry) => (entry.place ? entry : { ...entry, date: null }));
      await putAway.mutateAsync({ items, boughtOn: today });
    } catch {
      return;
    }
    toast(`${pluralize(plan.length, 'item')} put away`);
    props.onDone();
  }

  return (
    <>
      {props.items.map((item) => {
        const entry = plan.find(({ id }) => id === item.id)!;
        const place = entry.place ? storageLocations[entry.place].label : NOWHERE_LABEL;
        const date = entry.place && entry.date && `use by ${formatDay(entry.date, today)}`;
        return (
          <Disclosure
            key={item.id}
            label={[item.ingredient_name, formatQuantity(item)].filter(Boolean).join(', ')}
            value={[place, date].filter(Boolean).join(', ')}
            open={openId === item.id}
            onToggle={() => setOpenId(openId === item.id ? null : item.id)}
          >
            <ChoiceChips
              hideLabel
              label={`Where ${item.ingredient_name} goes`}
              options={placeOptions}
              value={entry.place ?? NOWHERE}
              onChange={(value) => change(item.id, { place: value === NOWHERE ? null : value })}
            />
            {entry.place && (
              <DateField
                label="Use by, from the package"
                value={entry.date ?? ''}
                onChange={(value) => change(item.id, { date: value || null })}
              />
            )}
          </Disclosure>
        );
      })}
      {putAway.isError && (
        <View style={styles.error}>
          <ErrorNote>{requestErrorMessage('put these away')()}</ErrorNote>
        </View>
      )}
      <View style={styles.actions}>
        <Button
          label={`Put away ${pluralize(plan.length, 'item')}`}
          loading={busy}
          loadingLabel="Putting away"
          onPress={() => run(save)}
        />
        <Button variant="text" label="Cancel" disabled={busy} onPress={props.onDone} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.lg },
  start: { alignSelf: 'flex-start', marginTop: spacing.lg },
  error: { marginTop: spacing.xl },
  actions: { marginTop: spacing.xl, flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
});
