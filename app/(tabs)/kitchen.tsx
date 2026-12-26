import { useLocalSearchParams, useRouter } from 'expo-router';
import Search from 'lucide-react-native/icons/search';
import { useState } from 'react';

import { Button } from '@/components/common/button';
import { PillTabs } from '@/components/common/pill-tabs';
import { TabScreen } from '@/components/common/tab-screen';
import { TextField } from '@/components/common/text-field';
import { EmptyKitchen } from '@/components/inventory/empty-kitchen';
import { Pantry } from '@/components/inventory/pantry';
import { storageLocationOptions, storageLocations } from '@/features/inventory/options';
import { useKitchenOverview } from '@/features/inventory/queries';
import { useAccount } from '@/features/auth/use-account';
import { isDescribed } from '@/features/kitchen/setup';
import { useDebounced } from '@/hooks/use-debounced';
import { useNow } from '@/hooks/use-now';
import type { StorageLocation } from '@/services/inventory';

const SEARCH_DELAY_MS = 250;
const placeOptions = [{ value: 'all', label: 'All' } as const, ...storageLocationOptions];

const isPlace = (value: string | undefined): value is StorageLocation =>
  value !== undefined && Object.hasOwn(storageLocations, value);

export default function KitchenScreen() {
  const { place: param } = useLocalSearchParams<{ place?: string }>();
  const place = isPlace(param) ? param : null;
  const router = useRouter();
  const { today } = useNow();
  const overview = useKitchenOverview(today);
  const { preferences } = useAccount();
  const [searchText, setSearchText] = useState('');
  const search = useDebounced(searchText.trim(), SEARCH_DELAY_MS);
  const isEmpty = overview.data?.tracked_ingredients === 0;

  const showPlace = (next: StorageLocation | 'all') =>
    router.setParams({ place: next === 'all' ? undefined : next });

  return (
    <TabScreen
      room="kitchen"
      title="Kitchen"
      actions={
        <>
          {!isEmpty && <Button variant="accent" label="Fridge check" href="/check" />}
          <Button
            variant="secondary"
            label={isDescribed(preferences) ? 'Edit my kitchen' : 'Set up my kitchen'}
            href="/settings/kitchen"
          />
        </>
      }
      tools={
        !isEmpty && (
          <>
            <TextField
              hideLabel
              label="Search your kitchen"
              placeholder="Search your kitchen"
              icon={Search}
              inputMode="search"
              autoCorrect={false}
              value={searchText}
              onChangeText={setSearchText}
            />
            <PillTabs
              label="Where"
              options={placeOptions}
              value={place ?? 'all'}
              onChange={showPlace}
            />
          </>
        )
      }
    >
      {isEmpty ? (
        <EmptyKitchen />
      ) : (
        <Pantry
          today={today}
          place={place}
          search={search}
          onShowEverything={() => {
            setSearchText('');
            showPlace('all');
          }}
        />
      )}
    </TabScreen>
  );
}
