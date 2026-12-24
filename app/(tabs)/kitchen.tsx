import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import Plus from 'lucide-react-native/icons/plus';
import Refrigerator from 'lucide-react-native/icons/refrigerator';
import SearchX from 'lucide-react-native/icons/search-x';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { EmptyState, ErrorState, Skeleton } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { PageHeader, Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { IngredientRow } from '@/components/inventory/ingredient-row';
import {
  ingredientCategories,
  ingredientCategoryOptions,
  storageLocationOptions,
  storageLocations,
} from '@/features/inventory/options';
import { useIngredients } from '@/features/inventory/queries';
import { useDebounced } from '@/hooks/use-debounced';
import { useNow } from '@/hooks/use-now';
import type { IngredientCategory, StorageLocation } from '@/services/inventory';
import { requestErrorMessage } from '@/utils/errors';

const locationOptions = [{ value: 'all', label: 'Everything' } as const, ...storageLocationOptions];
const categoryOptions = [
  { value: 'all', label: 'All categories' } as const,
  ...ingredientCategoryOptions,
];
const locations = Object.keys(storageLocations) as StorageLocation[];
const SEARCH_DELAY_MS = 250;

export default function KitchenScreen() {
  const [location, setLocation] = useState<StorageLocation | 'all'>('all');
  const [category, setCategory] = useState<IngredientCategory | 'all'>('all');
  const [choosingCategory, setChoosingCategory] = useState(false);
  const [searchText, setSearchText] = useState('');
  const search = useDebounced(searchText.trim(), SEARCH_DELAY_MS);
  const { today } = useNow();
  const query = useIngredients({
    location: location === 'all' ? null : location,
    category: category === 'all' ? null : category,
    search,
  });
  const ingredients = query.data?.pages.flat() ?? [];
  const narrowed = search !== '' || category !== 'all';

  function clearFilters() {
    setSearchText('');
    setCategory('all');
    setLocation('all');
  }

  return (
    <Screen>
      <PageHeader title="My Kitchen" subtitle="Everything you have, and where it is.">
        <Button label="Add ingredient" icon={Plus} href="/ingredients/new" />
      </PageHeader>
      <TextField
        label="Search"
        placeholder="Find an ingredient"
        inputMode="search"
        autoCorrect={false}
        value={searchText}
        onChangeText={setSearchText}
      />
      <ChoiceChips label="Show" options={locationOptions} value={location} onChange={setLocation} />
      <View style={styles.category}>
        <Button
          variant="secondary"
          icon={choosingCategory ? ChevronUp : ChevronDown}
          label={
            category === 'all'
              ? 'Filter by category'
              : `Category: ${ingredientCategories[category].label}`
          }
          expanded={choosingCategory}
          onPress={() => setChoosingCategory(!choosingCategory)}
          style={styles.categoryButton}
        />
        {choosingCategory && (
          <ChoiceChips
            label="Category"
            options={categoryOptions}
            value={category}
            onChange={(value) => {
              setCategory(value);
              setChoosingCategory(false);
            }}
          />
        )}
      </View>

      {query.isPending ? (
        <Skeleton height={260} />
      ) : query.isError ? (
        <ErrorState
          message={requestErrorMessage('load your kitchen')()}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      ) : ingredients.length === 0 && narrowed ? (
        <Panel>
          <EmptyState
            icon={SearchX}
            title="No matches"
            message="Nothing in your kitchen fits this search and these filters."
          >
            <Button variant="secondary" label="Clear search and filters" onPress={clearFilters} />
          </EmptyState>
        </Panel>
      ) : ingredients.length === 0 ? (
        <Panel>
          <EmptyState
            icon={location === 'all' ? Refrigerator : storageLocations[location].icon}
            title={
              location === 'all'
                ? 'Your kitchen is empty'
                : `Nothing in the ${storageLocations[location].label.toLowerCase()}`
            }
            message="Add a few things you have at home. It doesn't need to be complete."
          >
            <Button label="Add ingredient" icon={Plus} href="/ingredients/new" />
          </EmptyState>
        </Panel>
      ) : (
        <>
          {locations.map((place) => {
            const items = ingredients.filter((item) => item.storage_location === place);
            if (items.length === 0) return null;
            return (
              <Panel key={place} title={storageLocations[place].label}>
                <View role="list" style={styles.list}>
                  {items.map((item) => (
                    <IngredientRow key={item.id} ingredient={item} today={today} />
                  ))}
                </View>
              </Panel>
            );
          })}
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
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  category: { gap: 16 },
  categoryButton: { alignSelf: 'flex-start' },
  list: { marginBottom: -12 },
  more: { alignSelf: 'center' },
});
