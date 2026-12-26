import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Disclosure } from '@/components/common/disclosure';
import { EmptyState, ErrorState } from '@/components/common/feedback';
import { useGridColumns } from '@/components/common/grid';
import { ListCard, ListRow, LoadingRows, Section } from '@/components/common/list';
import {
  ingredientCategories,
  ingredientCategoryOptions,
  sortOptions,
  storageLocations,
} from '@/features/inventory/options';
import { spacing } from '@/constants/theme';
import { usableFoods } from '@/features/inventory/freshness';
import { useIngredients } from '@/features/inventory/queries';
import { groupBySpot, isDescribed, spotsIn } from '@/features/kitchen/setup';
import { useAccount } from '@/features/auth/use-account';
import type { IngredientCategory, IngredientSort, StorageLocation } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

import { IngredientTile } from './ingredient-tile';
import { MakeItLast } from './make-it-last';
import { Shelves } from './shelf';

const categoryOptions = [
  { value: 'all', label: 'Anything' } as const,
  ...ingredientCategoryOptions,
];
/** From this many tiles to a line, places with little in them share one. */
const SHARED_FROM = 6;
const SHELF_GAP = spacing.lg;

/** How many tiles wide a place is. Never one, because its name needs the room. */
const spanOf = (count: number, columns: number) =>
  columns < SHARED_FROM ? columns : Math.min(Math.max(count, 2), columns);

/** Rounded down, so places that fill a line exactly don't wrap. */
const widthOf = (span: number, columns: number) =>
  `${Math.floor((span / columns) * 10000) / 100}%` as const;

const locations = Object.keys(storageLocations) as StorageLocation[];

/** Everything in the kitchen on its shelves, grouped by where it lives. */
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
  const columns = useGridColumns();
  const { preferences } = useAccount();
  const groups = locations.flatMap((location) =>
    groupBySpot(
      ingredients.filter((item) => item.storage_location === location),
      spotsIn(location, preferences),
    ).map((group) => ({ ...group, location })),
  );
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
        <View style={styles.places}>
          {groups.map(({ location, spot, items }) => {
            const label = spot ?? storageLocations[location].label;
            const span = spanOf(items.length, columns);
            return (
              <View
                key={`${location} ${spot ?? ''}`}
                style={[styles.place, { width: widthOf(span, columns) }]}
              >
                <Section title={label} space="sm">
                  <Shelves label={label} place={location} columns={span}>
                    {items.map((item) => (
                      <IngredientTile key={item.id} ingredient={item} today={today} />
                    ))}
                  </Shelves>
                </Section>
              </View>
            );
          })}
        </View>
      )}
      {!isFiltered && !isDescribed(preferences) && query.isSuccess && (
        <View style={styles.setup}>
          <ListCard label="My kitchen">
            <ListRow
              title="Make this your kitchen"
              detail={
                <AppText variant="fine">
                  Your appliances, what you always have, and your own places
                </AppText>
              }
              href="/settings/kitchen"
            />
          </ListCard>
        </View>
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
  places: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -SHELF_GAP / 2 },
  place: { paddingHorizontal: SHELF_GAP / 2 },
  setup: { marginTop: spacing.xl },
  loading: { marginTop: spacing.lg },
  more: { marginTop: spacing.xl, alignSelf: 'center' },
});
