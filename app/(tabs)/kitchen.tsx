import { useLocalSearchParams, useRouter } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import CookingPot from 'lucide-react-native/icons/cooking-pot';
import Plus from 'lucide-react-native/icons/plus';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import Search from 'lucide-react-native/icons/search';
import { useState } from 'react';

import { Button } from '@/components/common/button';
import { FloatingButton } from '@/components/common/floating-button';
import { IconButton } from '@/components/common/icon-button';
import { PillTabs } from '@/components/common/pill-tabs';
import { TabScreen } from '@/components/common/tab-screen';
import { TextField } from '@/components/common/text-field';
import { EmptyKitchen } from '@/components/inventory/empty-kitchen';
import { Pantry } from '@/components/inventory/pantry';
import { storageLocationOptions, storageLocations } from '@/features/inventory/options';
import { useKitchenOverview } from '@/features/inventory/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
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
  const mobile = useBreakpoint() === 'mobile';
  const [searchText, setSearchText] = useState('');
  const search = useDebounced(searchText.trim(), SEARCH_DELAY_MS);
  const isEmpty = overview.data?.tracked_ingredients === 0;

  const showPlace = (next: StorageLocation | 'all') =>
    router.setParams({ place: next === 'all' ? undefined : next });

  return (
    <TabScreen
      title="Kitchen"
      actions={
        <>
          {mobile ? (
            <IconButton onHeader icon={CookingPot} label="My kitchen" href="/settings/kitchen" />
          ) : (
            <Button variant="secondary" label="My kitchen" href="/settings/kitchen" />
          )}
          <IconButton onHeader icon={ScanBarcode} label="Scan barcode" href="/ingredients/scan" />
          <IconButton onHeader icon={Camera} label="Add several" href="/ingredients/several" />
          {!mobile && <Button variant="accent" label="Add ingredient" href="/groceries" />}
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
      floating={mobile && <FloatingButton icon={Plus} label="Add ingredient" href="/groceries" />}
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
