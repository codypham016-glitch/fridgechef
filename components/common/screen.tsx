import { useRouter } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import House from 'lucide-react-native/icons/house';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/constants/theme';

import { Button } from './button';
import { Appear } from './motion';
import { OfflineNote } from './offline-note';

/** A scrolling page for forms and details. The main sections use TabScreen. */
export function Screen({
  onBack,
  actions,
  wide,
  children,
}: {
  /** Puts Back and Home at the top. Every page that covers the navigation needs a way out up there. */
  onBack?: () => void;
  /** At the other end of that line. */
  actions?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        role="main"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xxxl,
        }}
      >
        <Appear style={[styles.content, wide && styles.wide]}>
          <OfflineNote />
          {onBack && <WayOut onBack={onBack}>{actions}</WayOut>}
          {children}
        </Appear>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function WayOut({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  const router = useRouter();
  return (
    <View style={styles.wayOut}>
      <Button
        variant="text"
        label="Back"
        icon={<ArrowLeft size={20} color={colors.leaf} aria-hidden />}
        onPress={onBack}
      />
      <Button
        variant="text"
        label="Home"
        icon={<House size={20} color={colors.leaf} aria-hidden />}
        onPress={() => router.dismissTo('/')}
      />
      {children && <View style={styles.actions}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  wayOut: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.xl,
    rowGap: spacing.sm,
    marginBottom: spacing.md,
  },
  actions: { marginLeft: 'auto' },
  page: { flex: 1, backgroundColor: colors.paper },
  content: {
    width: '100%',
    maxWidth: layout.form,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  /** For a page with two columns. */
  wide: { maxWidth: layout.page },
});
