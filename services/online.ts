import { onlineManager } from '@tanstack/react-query';
import { addNetworkStateListener, getNetworkStateAsync } from 'expo-network';
import { useSyncExternalStore } from 'react';

import { isWeb } from '@/constants/theme';

// Browsers report this to React Query on their own. Phones need to be asked.
if (!isWeb) {
  onlineManager.setEventListener((setOnline) => {
    const show = (state: { isConnected?: boolean }) => setOnline(state.isConnected !== false);
    getNetworkStateAsync().then(show, () => {});
    const listener = addNetworkStateListener(show);
    return () => listener.remove();
  });
}

const subscribe = (onChange: () => void) => onlineManager.subscribe(onChange);

/** False when the device has no connection. True doesn't promise that a request will arrive. */
export const useOnline = () =>
  useSyncExternalStore(
    subscribe,
    () => onlineManager.isOnline(),
    () => true,
  );
