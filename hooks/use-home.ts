import type { Href } from 'expo-router';

import { isWeb } from '@/constants/theme';
import { useAccountStatus } from '@/features/auth/use-account';

/** Where "home" is: the front page for visitors to the website, and Home for everyone else. */
export function useHome(): Href {
  const visitor = useAccountStatus() === 'signedOut' && isWeb;
  return visitor ? '/welcome' : '/';
}
