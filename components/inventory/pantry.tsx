import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Disclosure } from '@/components/common/disclosure';
import { EmptyState, ErrorState } from '@/components/common/feedback';
import { Grid } from '@/components/common/grid';
import { LoadingRows, Section } from '@/components/common/list';
import {
  ingredientCategories,
  ingredientCategoryOptions,
  sortOptions,
  storageLocations,
} from '@/features/inventory/options';
import { spacing } from '@/constants/theme';
import { usableFoods } from '@/features/inventory/freshness';
import { useIngredients } from '@/features/inventory/queries';
import type { IngredientCategory, IngredientSort, StorageLocation } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

import { IngredientTile } from './ingredient-tile';
import { MakeItLast } from './make-it-last';

const categoryOptions = [
  { value: 'all', label: 'Anything' } as const,
  ...ingredientCategoryOptions,
];
const locations = Object.keys(storageLocations) as StorageLocation[];

/** Everything in the kitchen as tiles, grouped by where it lives. */
export function Pantry(props: {
  today: DateKey;
  place: StorageLocation | null;
  search: string;
  /** Clears the place and the search, which are set in the header. */
  onShowEverything: () => void;
}) {
  const { today, place } = props;
  const [category, setCategory] = useState<IngredientCategory | 'all'>('all');
  const [sort, setSort] = useState<IngredientSort>('name');
  const [filtering, setFiltering] = useState(false);
  const query = useIngredients({
    location: place,
    category: category === 'all' ? null : category,
    search: props.search,
    sort,
  });
  const ingredients = query.data?.pages.flat() ?? [];
  const isFiltered = category !== 'all' || props.search !== '';

  return (
    <View>
      <Disclosure
        label="Sort and filter"
        value={[
          category !== 'all' && ingredientCategories[category].label,
          sortOptions.find(({ value }) => value === sort)!.label,
        ]
          .filter(Boolean)
          .join(', ')}
        open={filtering}
        onToggle={() => setFiltering(!filtering)}
      >
        <ChoiceChips label="In order of" options={sortOptions} value={sort} onChange={setSort} />
        <ChoiceChips
          label="Category"
          options={categoryOptions}
          value={category}
          onChange={setCategory}
        />
      </Disclosure>

      {query.isPending ? (
        <View style={styles.loading}>
          <LoadingRows count={6} />
        </View>
      ) : query.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load your kitchen')()}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      ) : ingredients.length === 0 ? (
        <EmptyState
          message={
            place && !isFiltered
              ? `Nothing in your ${storageLocations[place].label.toLowerCase()} yet.`
              : 'Nothing matches. Try a wider search.'
          }
        >
          <Button
            variant="secondary"
            label="Show everything"
            onPress={() => {
              setCategory('all');
              props.onShowEverything();
            }}
          />
        </EmptyState>
      ) : (
        locations.map((location) => {
          const items = ingredients.filter((item) => item.storage_location === location);
          if (items.length === 0) return null;
          const { label } = storageLocations[location];
          return (
            <Section key={location} title={label} space="sm">
              <Grid label={label}>
                {items.map((item) => (
                  <IngredientTile key={item.id} ingredient={item} today={today} />
                ))}
              </Grid>
            </Section>
          );
        })
      )}
      {!isFiltered && <MakeItLast foods={usableFoods(ingredients, today)} limit={6} />}
      {query.hasNextPage && (
        <Button
          variant="secondary"
          label="Show more"
          loading={query.isFetchingNextPage}
          loadingLabel="Loading"
          onPress={() => query.fetchNextPage()}
          style={styles.more}
        />
      )}
      {query.isFetchNextPageError && (
        <AppText color="rust" role="alert">
          {requestErrorMessage('load the rest')()}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: spacing.lg },
  more: { marginTop: spacing.xl, alignSelf: 'center' },
});
