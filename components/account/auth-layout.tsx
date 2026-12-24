import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { KitchenPrint } from '@/components/common/kitchen-print';
import { Logo } from '@/components/common/logo';
import { Screen } from '@/components/common/screen';
import { colors, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

/** Signed-out pages. On desktop they face the kitchen print, like an endpaper. */
export function AuthLayout(props: { title: string; children: ReactNode }) {
  const desktop = useBreakpoint() === 'desktop';
  return (
    <View style={styles.page}>
      {desktop && (
        <View style={styles.endpaper}>
          <KitchenPrint height="100%" />
        </View>
      )}
      <View style={styles.form}>
        <Screen>
          <Logo />
          <AppText variant="title" headingLevel={1} style={styles.title}>
            {props.title}
          </AppText>
          <View style={styles.fields}>{props.children}</View>
        </Screen>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: colors.paper },
  endpaper: { flex: 1, borderRightWidth: 1, borderRightColor: colors.rule },
  form: { flex: 1 },
  title: { marginTop: spacing.xxxl },
  fields: { marginTop: spacing.lg, gap: spacing.lg },
});
