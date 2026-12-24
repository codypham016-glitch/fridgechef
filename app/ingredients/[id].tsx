import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { BlankLines, LedgerList, LedgerRow } from '@/components/common/ledger';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { DateMark } from '@/components/inventory/date-mark';
import { IngredientForm } from '@/components/inventory/ingredient-form';
import { IngredientOutcome } from '@/components/inventory/ingredient-outcome';
import { IngredientPhoto } from '@/components/inventory/photo-field';
import { spacing } from '@/constants/theme';
import { freshnessStatus } from '@/features/inventory/freshness';
import {
  dateSourceLabel,
  ingredientCategories,
  storageLocations,
} from '@/features/inventory/options';
import { useIngredient } from '@/features/inventory/queries';
import { formatQuantity } from '@/features/inventory/quantity';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { Ingredient } from '@/services/inventory';
import { formatDay } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

export default function IngredientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useIngredient(id);
  const [editing, setEditing] = useState(false);
  const toast = useToast();
  const close = useClose('/');

  if (query.isPending) {
    return (
      <Screen>
        <BlankLines count={6} loading />
      </Screen>
    );
  }
  if (query.isError) {
    return (
      <Screen>
        <ErrorState
          message={requestErrorMessage('load this ingredient')()}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      </Screen>
    );
  }
  if (query.data === null) {
    return (
      <Screen>
        <AppText variant="title" headingLevel={1} style={styles.missing}>
          This isn&apos;t in your kitchen
        </AppText>
        <Button label="Go to Kitchen" href="/" replace style={styles.start} />
      </Screen>
    );
  }
  if (editing) {
    return (
      // A new page, so it starts at the top.
      <Screen key="edit">
        <AppText variant="title" headingLevel={1}>
          Edit {query.data.name}
        </AppText>
        <IngredientForm
          existing={query.data}
          onCancel={() => setEditing(false)}
          onSaved={({ name }) => {
            toast(`${name} updated`);
            close();
          }}
        />
      </Screen>
    );
  }
  return (
    <Screen key="record">
      <IngredientRecord ingredient={query.data} onEdit={() => setEditing(true)} onDone={close} />
    </Screen>
  );
}

function IngredientRecord(props: {
  ingredient: Ingredient;
  onEdit: () => void;
  onDone: () => void;
}) {
  const { ingredient } = props;
  const { today } = useNow();
  const { expiration_date: date, expiration_date_type: dateSource } = ingredient;
  const facts = [
    ['Amount', formatQuantity(ingredient)],
    ['Brand', ingredient.brand],
    ['Category', ingredientCategories[ingredient.category].label],
    ['Bought', ingredient.purchase_date && formatDay(ingredient.purchase_date, today)],
  ] as const;

  return (
    <>
      <View style={styles.top}>
        <Button variant="text" label="Back" onPress={props.onDone} />
        <Button variant="text" label="Edit" onPress={props.onEdit} style={styles.edit} />
      </View>
      {ingredient.image_url && (
        <IngredientPhoto photo={{ savedPath: ingredient.image_url }} subject={ingredient.name} />
      )}
      <AppText variant="mono" style={styles.place}>
        {storageLocations[ingredient.storage_location].label}
      </AppText>
      <AppText variant="title" headingLevel={1} style={styles.name}>
        {ingredient.name}
      </AppText>
      <LedgerList label="Details">
        {date && (
          <LedgerRow
            title="Date"
            detail={dateSource && <AppText variant="fine">{dateSourceLabel(dateSource)}</AppText>}
            end={<DateMark date={date} today={today} />}
          />
        )}
        {facts.map(
          ([label, value]) =>
            value && (
              <LedgerRow
                key={label}
                title={label}
                end={
                  <AppText variant="mono" style={styles.value}>
                    {value}
                  </AppText>
                }
              />
            ),
        )}
      </LedgerList>
      {ingredient.notes && <AppText style={styles.notes}>{ingredient.notes}</AppText>}
      {date && freshnessStatus(date, today) === 'past' && (
        <AppText style={styles.notes}>
          A date alone can&apos;t tell you if food is safe. Check the food and its label. When in
          doubt, throw it out.
        </AppText>
      )}
      <View style={styles.outcome}>
        <IngredientOutcome ingredient={ingredient} onDone={props.onDone} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  missing: { marginTop: spacing.xxl },
  start: { alignSelf: 'flex-start', marginTop: spacing.lg },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  edit: { justifyContent: 'flex-end' },
  place: { marginTop: spacing.lg },
  name: { marginTop: spacing.xs, marginBottom: spacing.lg },
  value: { textAlign: 'right' },
  notes: { marginTop: spacing.lg },
  outcome: { marginTop: spacing.xxl },
});
