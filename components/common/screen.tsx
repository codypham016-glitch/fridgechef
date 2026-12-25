import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/constants/theme';

import { Appear } from './motion';
import { OfflineNote } from './offline-note';

/** A scrolling page for forms and details. The main sections use TabScreen. */
export function Screen({ children, wide }: { children: ReactNode; wide?: boolean }) {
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
          {children}
        </Appear>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
