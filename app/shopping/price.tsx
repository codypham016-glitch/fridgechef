import { useLocalSearchParams } from 'expo-router';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { IconButton } from '@/components/common/icon-button';
import { ListCard, ListRow, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import {
  describePrice,
  priceSchema,
  pricesFor,
  rankPrices,
  storeChoices,
  toPriceNote,
} from '@/features/shopping/prices';
import { useDeletePrice, usePriceNotes, useSavePrice } from '@/features/shopping/queries';
import { useRequestId } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import { useNow } from '@/hooks/use-now';
import type { PriceNote } from '@/services/prices';
import { formatDay } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

const MAX_NAME = 120;

/** What one thing cost at each store, and a form to write down another price. */
export default function PriceScreen() {
  const params = useLocalSearchParams<{ name?: string }>();
  const name = (params.name ?? '').trim().slice(0, MAX_NAME);
  const close = useClose('/shopping/prices');
  const notes = usePriceNotes();

  return (
    <Screen onBack={close}>
      {name === '' ? (
        <>
          <AppText variant="title" headingLevel={1} style={styles.title}>
            Choose something first
          </AppText>
          <Button label="Go to Where to buy" href="/shopping/prices" replace style={styles.start} />
        </>
      ) : (
        <>
          <AppText variant="title" headingLevel={1} style={styles.title}>
            {name}
          </AppText>
          {notes.isPending ? (
            <LoadingRows count={3} />
          ) : notes.isLoadingError ? (
            <ErrorState
              message={requestErrorMessage('load your prices')()}
              onRetry={() => notes.refetch()}
              retrying={notes.isFetching}
            />
          ) : (
            <>
              <StorePrices prices={pricesFor(name, notes.data ?? [])} />
              <PriceForm name={name} notes={notes.data ?? []} onDone={close} />
            </>
          )}
        </>
      )}
    </Screen>
  );
}

function StorePrices({ prices }: { prices: readonly PriceNote[] }) {
  const { today } = useNow();
  const toast = useToast();
  const savePrice = useSavePrice();
  const deletePrice = useDeletePrice();
  const ranked = rankPrices(prices);
  if (prices.length === 0) return null;

  async function putBack(note: PriceNote) {
    try {
      await savePrice.mutateAsync(note);
    } catch {
      toast("We couldn't put that price back.", { tone: 'error' });
    }
  }

  async function remove(note: PriceNote) {
    try {
      await deletePrice.mutateAsync(note.id);
      toast(`Price at ${note.store} deleted`, {
        action: { label: 'Undo', onPress: () => putBack(note) },
      });
    } catch {
      toast("We couldn't delete that price.", { tone: 'error' });
    }
  }

  return (
    <View style={styles.prices}>
      <ListCard label="Last price at each store">
        {ranked.prices.map((note, index) => {
          const cheapest = ranked.comparable && prices.length > 1 && index === 0;
          return (
            <ListRow
              key={note.id}
              title={note.store}
              detail={
                <AppText variant="fine">
                  {[cheapest && 'Cheapest', note.item_name, formatDay(note.noted_on, today)]
                    .filter(Boolean)
                    .join(', ')}
                </AppText>
              }
              end={
                <View style={styles.end}>
                  <AppText variant="label" style={styles.price}>
                    {describePrice(note)}
                  </AppText>
                  <IconButton
                    quiet
                    icon={Trash2}
                    label={`Delete the price at ${note.store}`}
                    onPress={() => remove(note)}
                  />
                </View>
              }
            />
          );
        })}
      </ListCard>
      {!ranked.comparable && (
        <AppText variant="fine">
          Write down the size at each store to see which is cheapest.
        </AppText>
      )}
    </View>
  );
}

function PriceForm(props: { name: string; notes: readonly PriceNote[]; onDone: () => void }) {
  const { name, notes } = props;
  const { today } = useNow();
  const toast = useToast();
  const savePrice = useSavePrice();
  const requests = useRequestId();
  const [stores] = useState(() => storeChoices(notes));
  const last = notes[0];

  const form = useForm({
    schema: priceSchema,
    // Prices from one trip are written down one after the other.
    initial: {
      store: last?.noted_on === today ? last.store : '',
      price: '',
      quantity: '',
      unit: '',
    },
    describeError: requestErrorMessage('save this price'),
    onSubmit: async (values) => {
      const wish = JSON.stringify(values);
      await savePrice.mutateAsync(toPriceNote(values, { id: requests.idFor(wish), name, today }));
      requests.done(wish);
      toast(`Price at ${values.store} saved`);
      props.onDone();
    },
  });
  const { values, errors, set } = form;

  return (
    <Section title="What you paid" space="none">
      <View style={styles.fields}>
        <TextField
          label="Price"
          inputMode="decimal"
          value={values.price}
          onChangeText={(value) => set('price', value)}
          error={errors.price}
          onSubmitEditing={form.submit}
        />
        <View style={styles.store}>
          <TextField
            label="Store"
            maxLength={60}
            value={values.store}
            onChangeText={(value) => set('store', value)}
            error={errors.store}
            onSubmitEditing={form.submit}
          />
          <ChoiceChips
            hideLabel
            label="Stores"
            options={stores.map((store) => ({ value: store, label: store }))}
            value={values.store}
            onChange={(value) => set('store', value)}
          />
        </View>
        <View style={styles.pair}>
          <View style={styles.amount}>
            <TextField
              label="Size"
              hint="Optional, to compare packages."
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
              placeholder="gal, oz, lb"
              autoCapitalize="none"
              value={values.unit}
              onChangeText={(value) => set('unit', value)}
              error={errors.unit}
              onSubmitEditing={form.submit}
            />
          </View>
        </View>
      </View>
      {form.formError && (
        <View style={styles.error}>
          <ErrorNote>{form.formError}</ErrorNote>
        </View>
      )}
      <Button
        label="Save price"
        loading={form.submitting}
        loadingLabel="Saving"
        onPress={form.submit}
        style={styles.save}
      />
    </Section>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.lg },
  start: { alignSelf: 'flex-start' },
  prices: { gap: spacing.md, marginBottom: spacing.xl },
  end: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  price: { flexShrink: 1, textAlign: 'right' },
  fields: { gap: spacing.lg },
  store: { gap: spacing.md },
  pair: { flexDirection: 'row', gap: spacing.md },
  amount: { flex: 3, minWidth: 0 },
  unit: { flex: 2, minWidth: 0 },
  error: { marginTop: spacing.xl },
  save: { alignSelf: 'flex-start', marginTop: spacing.xl },
});
