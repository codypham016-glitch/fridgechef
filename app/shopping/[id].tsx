import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { itemSchema, toItemFields, toItemValues } from '@/features/shopping/item-form';
import { aisles } from '@/features/shopping/options';
import {
  useRemoveItem,
  useRestoreItem,
  useShoppingList,
  useUpdateItem,
} from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import type { ShoppingItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';

export default function ShoppingItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useShoppingList();
  const close = useClose('/shopping');
  const found = query.data?.find((item) => item.id === id);
  // Kept, so the form stays put while it closes after removing the item.
  const [item, setItem] = useState(found);
  if (!item && found) setItem(found);

  return (
    <Screen onBack={close}>
      {item ? (
        <ItemForm item={item} onDone={close} />
      ) : query.isPending ? (
        <LoadingRows count={5} />
      ) : query.isError ? (
        <ErrorState
          message={requestErrorMessage('load this item')()}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      ) : (
        <>
          <AppText variant="title" headingLevel={1} style={styles.missing}>
            This isn&apos;t on your list
          </AppText>
          <Button label="Go to Shopping" href="/shopping" replace style={styles.start} />
        </>
      )}
    </Screen>
  );
}

function ItemForm({ item, onDone }: { item: ShoppingItem; onDone: () => void }) {
  const toast = useToast();
  const updateItem = useUpdateItem();
  const removeItem = useRemoveItem();
  const { busy: removing, run } = useBusy();
  const restoreItem = useRestoreItem();
  const [removeError, setRemoveError] = useState<string | null>(null);

  const form = useForm({
    schema: itemSchema,
    initial: toItemValues(item),
    describeError: requestErrorMessage('save your changes'),
    onSubmit: async (values) => {
      await updateItem.mutateAsync({ id: item.id, fields: toItemFields(values) });
      toast(`${values.name} updated`);
      onDone();
    },
  });
  const { values, errors, set } = form;
  const error = removeError ?? form.formError;

  async function putBack() {
    try {
      await restoreItem.mutateAsync(item);
      toast(`${item.ingredient_name} is back on your list`);
    } catch {
      toast(`We couldn't put ${item.ingredient_name} back.`, { tone: 'error' });
    }
  }

  async function remove() {
    setRemoveError(null);
    try {
      await removeItem.mutateAsync(item.id);
    } catch {
      setRemoveError(requestErrorMessage('remove this item')());
      return;
    }
    toast(`${item.ingredient_name} removed`, { action: { label: 'Undo', onPress: putBack } });
    onDone();
  }

  return (
    <>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Edit {item.ingredient_name}
      </AppText>
      <View style={styles.fields}>
        <TextField
          label="Name"
          value={values.name}
          onChangeText={(value) => set('name', value)}
          error={errors.name}
          onSubmitEditing={form.submit}
        />
        <View style={styles.pair}>
          <View style={styles.amount}>
            <TextField
              label="Amount"
              inputMode="decimal"
              value={values.quantity}
              onChangeText={(value) => set('quantity', value)}
              error={errors.quantity}
              onSubmitEditing={form.submit}
            />
          </View>
          <View style={styles.unit}>
            <TextField
              label="Unit"
              placeholder="g, cups, bag"
              autoCapitalize="none"
              value={values.unit}
              onChangeText={(value) => set('unit', value)}
              error={errors.unit}
              onSubmitEditing={form.submit}
            />
          </View>
        </View>
      </View>
      <Section title="Aisle" space="xl">
        <ChoiceChips
          hideLabel
          label="Aisle"
          options={aisles}
          value={values.aisle}
          onChange={(value) => set('aisle', value)}
        />
      </Section>
      <View style={styles.cost}>
        <TextField
          label="Estimated cost"
          hint="Your own guess for the full amount."
          inputMode="decimal"
          value={values.cost}
          onChangeText={(value) => set('cost', value)}
          error={errors.cost}
          onSubmitEditing={form.submit}
        />
        <Button
          variant="text"
          label="Prices at each store"
          href={{ pathname: '/shopping/price', params: { name: item.ingredient_name } }}
        />
      </View>
      {error && (
        <View style={styles.error}>
          <ErrorNote>{error}</ErrorNote>
        </View>
      )}
      <View style={styles.actions}>
        <Button
          label="Save changes"
          loading={form.submitting}
          loadingLabel="Saving"
          disabled={removing}
          onPress={form.submit}
        />
        <Button variant="text" label="Cancel" onPress={onDone} />
      </View>
      <Button
        variant="text"
        label="Remove from list"
        loading={removing}
        loadingLabel="Removing"
        disabled={form.submitting}
        onPress={() => run(remove)}
        style={styles.remove}
      />
    </>
  );
}

const styles = StyleSheet.create({
  missing: { marginTop: spacing.xxl },
  start: { alignSelf: 'flex-start', marginTop: spacing.lg },
  title: { marginBottom: spacing.xl },
  fields: { gap: spacing.lg },
  pair: { flexDirection: 'row', gap: spacing.md },
  amount: { flex: 3, minWidth: 0 },
  unit: { flex: 2, minWidth: 0 },
  cost: { marginTop: spacing.xl },
  error: { marginTop: spacing.xl },
  actions: { marginTop: spacing.xl, flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
  remove: { marginTop: spacing.xl },
});
