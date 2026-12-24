import {
  focusManager,
  MutationCache,
  onlineManager,
  QueryCache,
  QueryClient,
} from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

import { reportError } from './error-reports';

/** How long something stays readable without a connection. */
export const CACHE_MS = 7 * 24 * 60 * 60 * 1000;

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: (error) => reportError(error) }),
  mutationCache: new MutationCache({ onError: (error) => reportError(error) }),
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, gcTime: CACHE_MS },
    // Without a connection a change fails at once, and says so, instead of waiting out of sight.
    mutations: { networkMode: 'always' },
  },
});

// Browsers report focus on their own; mobile apps report it through AppState.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));
}

// Sends changes that waited for a connection, such as items crossed off in a store.
onlineManager.subscribe((online) => {
  if (online) queryClient.resumePausedMutations().catch(() => {});
});
