import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/constants/theme';

import { useBreakpoint } from './use-breakpoint';

/** The navigation bar on phones, which floats over the page. */
export const BAR_HEIGHT = 68;

/** How much room the end of a main section leaves, so nothing hides behind the bar. */
export function useBarClearance(): number {
  const { bottom } = useSafeAreaInsets();
  if (useBreakpoint() !== 'mobile') return spacing.xxxl;
  return Math.max(bottom, spacing.md) + BAR_HEIGHT + spacing.xxl;
}
