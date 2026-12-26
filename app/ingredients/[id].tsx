import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { LoadingRows, ListCard, ListRow } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { DateMark } from '@/components/inventory/date-mark';
import { FoodFacts } from '@/components/good-for/good-in-it';
import { FoodValues } from '@/components/nutrition/nutrition-facts';
import { FoodPicture } from '@/components/inventory/food-picture';
import { IngredientForm } from '@/components/inventory/ingredient-form';
import { IngredientOutcome } from '@/components/inventory/ingredient-outcome';
import { IngredientPhoto } from '@/components/inventory/photo-field';
import { radius, spacing } from '@/constants/theme';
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
  const close = useClose('/kitchen');

  if (query.isPending) {
    return (
      <Screen>
        <LoadingRows count={6} />
      </Screen>
    );
  }
  if (query.isLoadingError) {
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
      <Screen title="This isn't in your kitchen">
        <Button label="Go to Kitchen" href="/kitchen" replace style={styles.start} />
      </Screen>
    );
  }
  if (editing) {
    return (
      // A new page, so it starts at the top.
      <Screen title={`Edit ${query.data.name}`} key="edit" onBack={() => setEditing(false)}>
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
    <Screen
      key="record"
      title={query.data.name}
      summary={[storageLocations[query.data.storage_location].label, query.data.spot]
        .filter(Boolean)
        .join(', ')}
      onBack={close}
      actions={<Button variant="text" label="Edit" onPress={() => setEditing(true)} />}
    >
      <IngredientRecord ingredient={query.data} onDone={close} />
    </Screen>
  );
}

function IngredientRecord(props: { ingredient: Ingredient; onDone: () => void }) {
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
      {ingredient.image_url ? (
        <IngredientPhoto photo={{ savedPath: ingredient.image_url }} subject={ingredient.name} />
      ) : (
        <View style={styles.picture}>
          <FoodPicture name={ingredient.name} category={ingredient.category} />
        </View>
      )}
      <View style={styles.heading}>{date && <DateMark date={date} today={today} />}</View>
      <ListCard label="Details">
        {date && (
          <ListRow
            title="Date"
            detail={dateSource && <AppText variant="fine">{dateSourceLabel(dateSource)}</AppText>}
            end={
              <AppText variant="label" style={styles.value}>
                {formatDay(date, today)}
              </AppText>
            }
          />
        )}
        {facts.map(
          ([label, value]) =>
            value && (
              <ListRow
                key={label}
                title={label}
                end={
                  <AppText variant="label" style={styles.value}>
                    {value}
                  </AppText>
                }
              />
            ),
        )}
      </ListCard>
      {ingredient.notes && <AppText style={styles.notes}>{ingredient.notes}</AppText>}
      {date && freshnessStatus(date, today) === 'past' && (
        <AppText style={styles.notes}>
          A date alone can&apos;t tell you if food is safe. Check the food and its label. When in
          doubt, throw it out.
        </AppText>
      )}
      {!(date && freshnessStatus(date, today) === 'past') && (
        <Button
          variant="secondary"
          label="Find recipes with this"
          href={{ pathname: '/recipes/find', params: { use: ingredient.id } }}
          style={styles.start}
        />
      )}
      <FoodFacts name={ingredient.name} />
      <FoodValues name={ingredient.name} />
      <View style={styles.outcome}>
        <IngredientOutcome ingredient={ingredient} onDone={props.onDone} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start', marginTop: spacing.lg },
  picture: { borderRadius: radius.card, overflow: 'hidden' },
  heading: {
    marginVertical: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  name: { flexShrink: 1 },
  value: { textAlign: 'right' },
  notes: { marginTop: spacing.lg },
  outcome: { marginTop: spacing.xxl },
});
