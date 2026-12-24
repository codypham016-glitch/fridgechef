import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Logo } from '@/components/common/logo';
import { colors, layout, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { ShelfIllustration } from './shelf-illustration';

/** Signed-out screens: the form, beside a brand panel when there is room for it. */
export function AuthLayout(props: { title: string; subtitle?: string; children: ReactNode }) {
  const breakpoint = useBreakpoint();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      {breakpoint === 'desktop' && (
        <View role="complementary" aria-label="FridgeChef" style={styles.brand}>
          <Logo inverted />
          <ShelfIllustration />
          <AppText variant="display" color="onForest" style={styles.tagline}>
            Everything in your kitchen, working together.
          </AppText>
        </View>
      )}
      <KeyboardAvoidingView
        style={styles.main}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          role="main"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xxl },
          ]}
        >
          <View style={styles.form}>
            {breakpoint !== 'desktop' && <Logo />}
            <View style={styles.heading}>
              <AppText variant="displayCompact" headingLevel={1}>
                {props.title}
              </AppText>
              {props.subtitle && <AppText color="inkMuted">{props.subtitle}</AppText>}
            </View>
            {props.children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  brand: {
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing.xxxl,
    backgroundColor: colors.forest,
  },
  tagline: { maxWidth: 440 },
  main: { flex: 1.1 },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: spacing.xl },
  form: {
    width: '100%',
    maxWidth: layout.formMaxWidth - 120,
    marginHorizontal: 'auto',
    gap: spacing.xl,
  },
  heading: { gap: spacing.xs },
});
