import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Disclosure } from '@/components/common/disclosure';
import { EmptyState, ErrorState } from '@/components/common/feedback';
import { BlankLines, LedgerList, Section } from '@/components/common/ledger';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import {
  ingredientCategories,
  ingredientCategoryOptions,
  sortOptions,
  storageLocationOptions,
  storageLocations,
} from '@/features/inventory/options';
import { useIngredients } from '@/features/inventory/queries';
import { useDebounced } from '@/hooks/use-debounced';
import type { IngredientCategory, IngredientSort, StorageLocation } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

import { IngredientRow } from './ingredient-row';

const locationOptions = [{ value: 'all', label: 'Anywhere' } as const, ...storageLocationOptions];
const categoryOptions = [
  { value: 'all', label: 'Anything' } as const,
  ...ingredientCategoryOptions,
];
const locations = Object.keys(storageLocations) as StorageLocation[];
const SEARCH_DELAY_MS = 250;

/** Everything in the kitchen, grouped by where it lives. Searching stays folded away. */
export function Pantry({ today }: { today: DateKey }) {
  const [location, setLocation] = useState<StorageLocation | 'all'>('all');
  const [category, setCategory] = useState<IngredientCategory | 'all'>('all');
  const [sort, setSort] = useState<IngredientSort>('name');
  const [finding, setFinding] = useState(false);
  const [searchText, setSearchText] = useState('');
  const search = useDebounced(searchText.trim(), SEARCH_DELAY_MS);
  const query = useIngredients({
    location: location === 'all' ? null : location,
    category: category === 'all' ? null : category,
    search,
    sort,
  });
  const ingredients = query.data?.pages.flat() ?? [];

  const activeFilters = [
    searchText.trim(),
    location !== 'all' && storageLocations[location].label,
    category !== 'all' && ingredientCategories[category].label,
    sort === 'date' && 'Soonest date',
  ].filter(Boolean);

  function clearFilters() {
    setSearchText('');
    setCategory('all');
    setLocation('all');
  }

  return (
    <View>
      <Disclosure
        label="Find something"
        value={activeFilters.join(', ')}
        open={finding}
        onToggle={() => setFinding(!finding)}
      >
        <TextField
          label="Name"
          inputMode="search"
          autoCorrect={false}
          value={searchText}
          onChangeText={setSearchText}
        />
        <ChoiceChips
          label="Where"
          options={locationOptions}
          value={location}
          onChange={setLocation}
        />
        <ChoiceChips
          label="Category"
          options={categoryOptions}
          value={category}
          onChange={setCategory}
        />
        <ChoiceChips label="In order of" options={sortOptions} value={sort} onChange={setSort} />
      </Disclosure>

      {query.isPending ? (
        <View style={styles.loading}>
          <BlankLines count={6} loading />
        </View>
      ) : query.isError ? (
        <ErrorState
          message={requestErrorMessage('load your kitchen')()}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      ) : ingredients.length === 0 ? (
        <EmptyState message="Nothing matches. Try a wider search.">
          <Button variant="secondary" label="Show everything" onPress={clearFilters} />
        </EmptyState>
      ) : (
        locations.map((place, index) => {
          const items = ingredients.filter((item) => item.storage_location === place);
          if (items.length === 0) return null;
          return (
            <Section
              key={place}
              title={storageLocations[place].label}
              space={index === 0 ? 'lg' : 'xl'}
            >
              <LedgerList label={storageLocations[place].label}>
                {items.map((item) => (
                  <IngredientRow key={item.id} ingredient={item} today={today} />
                ))}
              </LedgerList>
            </Section>
          );
        })
      )}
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
        <AppText color="clay" role="alert">
          {requestErrorMessage('load the rest')()}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: spacing.xl },
  more: { marginTop: spacing.lg, alignSelf: 'flex-start' },
});
