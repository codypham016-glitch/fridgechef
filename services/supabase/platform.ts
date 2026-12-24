import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { AppState } from 'react-native';
import type { SupabaseClient } from '@supabase/supabase-js';

import { createChunkedStorage } from './chunked-storage';

// supabase-js uses WebCrypto for its sign-in security codes (PKCE). Hermes has none, and
// supabase-js would silently fall back to Math.random, so provide the real thing.
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: {
      getRandomValues: Crypto.getRandomValues,
      randomUUID: Crypto.randomUUID,
      subtle: {
        digest: (_algorithm: string, data: BufferSource) =>
          Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data),
      },
    },
  });
}

/** Keychain on iOS, Keystore on Android. */
export const sessionStorage = createChunkedStorage(SecureStore);
export const readSessionStorage = (key: string) => sessionStorage.getItem(key);

/** Mobile systems pause timers in the background, so refresh tokens only while active. */
export function bindAutoRefresh(client: SupabaseClient<any>) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') client.auth.startAutoRefresh();
    else client.auth.stopAutoRefresh();
  });
}
