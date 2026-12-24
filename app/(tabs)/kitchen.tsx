import Plus from 'lucide-react-native/icons/plus';
import Refrigerator from 'lucide-react-native/icons/refrigerator';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { EmptyState, ErrorState, Skeleton } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { PageHeader, Screen } from '@/components/common/screen';
import { IngredientRow } from '@/components/inventory/ingredient-row';
import { storageLocationOptions, storageLocations } from '@/features/inventory/options';
import { useIngredients } from '@/features/inventory/queries';
import { useNow } from '@/hooks/use-now';
import type { StorageLocation } from '@/services/inventory';
import { requestErrorMessage } from '@/utils/errors';

const filterOptions = [{ value: 'all', label: 'Everything' } as const, ...storageLocationOptions];
const locations = Object.keys(storageLocations) as StorageLocation[];

export default function KitchenScreen() {
  const [filter, setFilter] = useState<StorageLocation | 'all'>('all');
  const { today } = useNow();
  const query = useIngredients(filter === 'all' ? null : filter);
  const ingredients = query.data?.pages.flat() ?? [];

  return (
    <Screen>
      <PageHeader title="My Kitchen" subtitle="Everything you have, and where it is.">
        <Button label="Add ingredient" icon={Plus} href="/ingredients/new" />
      </PageHeader>
      <ChoiceChips label="Show" options={filterOptions} value={filter} onChange={setFilter} />

      {query.isPending ? (
        <Skeleton height={260} />
      ) : query.isError ? (
        <ErrorState
          message={requestErrorMessage('load your kitchen')()}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      ) : ingredients.length === 0 ? (
        <Panel>
          <EmptyState
            icon={filter === 'all' ? Refrigerator : storageLocations[filter].icon}
            title={
              filter === 'all'
                ? 'Your kitchen is empty'
                : `Nothing in the ${storageLocations[filter].label.toLowerCase()}`
            }
            message="Add a few things you have at home. It doesn't need to be complete."
          >
            <Button label="Add ingredient" icon={Plus} href="/ingredients/new" />
          </EmptyState>
        </Panel>
      ) : (
        <>
          {locations.map((location) => {
            const items = ingredients.filter((item) => item.storage_location === location);
            if (items.length === 0) return null;
            return (
              <Panel key={location} title={storageLocations[location].label}>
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
  list: { marginBottom: -12 },
  more: { alignSelf: 'center' },
});
