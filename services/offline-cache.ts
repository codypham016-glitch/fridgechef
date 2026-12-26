import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import {
  persistQueryClientRestore,
  persistQueryClientSubscribe,
} from '@tanstack/react-query-persist-client';

import { CACHE_MS, queryClient } from './query-client';

/**
 * What someone last saw, kept on the device so the app opens without a connection. One copy per
 * account, and gone after signing out.
 */
const PREFIX = 'cache:';
/** Raise this when the shape of what the services return changes. */
const CACHE_VERSION = '3';
/** The first part of a query's key. Photo links expire, so they stay out. */
const kept = new Set([
  'account',
  'kitchen',
  'recipes',
  'shopping',
  'plan',
  'games',
  'diary',
  'lessons',
]);

/** Fills the app with what was kept, then keeps it up to date. Returns how to stop. */
export async function openCache(userId: string): Promise<() => void> {
  const options = {
    queryClient,
    persister: createAsyncStoragePersister({ storage: AsyncStorage, key: PREFIX + userId }),
    buster: CACHE_VERSION,
  };
  try {
    await persistQueryClientRestore({ ...options, maxAge: CACHE_MS });
    // Shown at once, but another device may have changed things since. Each screen checks when it opens.
    await queryClient.invalidateQueries({ refetchType: 'none' });
  } catch {
    // Storage is blocked or damaged. Everything still loads from the server.
  }
  return persistQueryClientSubscribe({
    ...options,
    dehydrateOptions: {
      shouldDehydrateQuery: ({ state, queryKey }) =>
        state.status === 'success' && kept.has(String(queryKey[0])),
    },
  });
}

/** Removes every account's copy and unfinished drafts. Others may use this device next. */
export async function clearDevice(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(
      keys.filter((key) => key.startsWith(PREFIX) || key.startsWith('draft:')),
    );
  } catch {
    // Storage is blocked, so there is nothing in it.
  }
}
