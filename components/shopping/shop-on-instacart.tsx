import { useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppText } from '@/components/common/app-text';
import { ErrorNote } from '@/components/common/feedback';
import { Touchable } from '@/components/common/touchable';
import { isWeb, spacing, typography } from '@/constants/theme';
import { useInstacartReady } from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import { createInstacartList, toInstacartItems } from '@/services/instacart';
import { queryClient } from '@/services/query-client';
import type { ShoppingItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';

// Instacart sets the look and the words of this button. Don't match them to ours:
// https://docs.instacart.com/developer_platform_api/guide/concepts/design/cta_design
const KALE = '#003D29';
const CASHEW = '#FAF1E5';
const LABEL = 'Shop on Instacart';

/** Opens what is still to buy on Instacart. Nothing is sent before the press. Hidden without a key. */
export function ShopOnInstacart({ list }: { list: readonly ShoppingItem[] }) {
  const ready = useInstacartReady().data === true;
  const { busy, run } = useBusy();
  const [error, setError] = useState<string | null>(null);
  const items = toInstacartItems(list);
  if (!ready || items.length === 0) return null;

  async function open() {
    setError(null);
    // Browsers block a tab that opens after waiting, so it opens empty and gets its address later.
    const tab = isWeb ? window.open('', '_blank') : null;
    if (tab) tab.opener = null;
    try {
      const url = await queryClient.fetchQuery({
        queryKey: ['instacart-list', items],
        queryFn: () => createInstacartList(items),
        // An unchanged list keeps its page, as Instacart asks.
        staleTime: 24 * 60 * 60 * 1000,
        gcTime: 24 * 60 * 60 * 1000,
      });
      if (tab) tab.location.replace(url);
      else if (isWeb) window.location.assign(url);
      else await Linking.openURL(url);
    } catch {
      tab?.close();
      setError(requestErrorMessage('open your list on Instacart')());
    }
  }

  return (
    <View style={styles.block}>
      <Touchable
        squish
        accessibilityRole="button"
        accessibilityLabel={LABEL}
        aria-busy={busy}
        disabled={busy}
        onPress={() => run(open)}
        baseStyle={styles.button}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        {busy ? (
          <ActivityIndicator size="small" color={CASHEW} style={styles.logo} aria-hidden />
        ) : (
          <Carrot />
        )}
        <AppText style={styles.label}>{LABEL}</AppText>
      </Touchable>
      <AppText variant="fine">Pick a store near you there and see its prices.</AppText>
      {error && <ErrorNote>{error}</ErrorNote>}
    </View>
  );
}

/** Instacart's own logo file, unchanged. */
function Carrot() {
  return (
    <Svg width={22} height={22} viewBox="0 0 42.3 52.9" aria-hidden>
      <Path
        fill="#0AAD0A"
        d="M36.4,8.6c-2.3,0-4,1-5.5,3.2l-4.4,6.4V0H15.9v18.2l-4.4-6.4C9.9,9.6,8.2,8.6,5.9,8.6C2.4,8.6,0,11.2,0,14.4c0,2.7,1.3,4.5,4,6.3l17.1,11l17.1-11c2.7-1.8,4-3.5,4-6.3C42.3,11.2,39.9,8.6,36.4,8.6z"
      />
      <Path fill="#FF7009" d="M21.1,34.4c10.2,0,18.5,7.6,18.5,18.5h-37C2.6,42,11,34.4,21.1,34.4z" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  block: { alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.xl },
  button: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 29.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: KALE,
  },
  active: { opacity: 0.9 },
  logo: { width: 22, height: 22 },
  label: { ...typography.button, color: CASHEW },
});
