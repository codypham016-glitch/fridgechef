import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { AppText } from './app-text';

/** Scrolling page with responsive gutters. `narrow` suits forms and reading. */
export function Screen(props: { narrow?: boolean; children: ReactNode }) {
  const breakpoint = useBreakpoint();
  const insets = useSafeAreaInsets();
  const gutter = { mobile: spacing.lg, tablet: spacing.xl, desktop: spacing.xxxl }[breakpoint];
  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        role="main"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: gutter,
          paddingTop:
            insets.top + (breakpoint === 'mobile' ? spacing.xl : spacing.xxl + spacing.sm),
          paddingBottom: insets.bottom + spacing.xxxl,
        }}
      >
        <View style={[styles.content, props.narrow && styles.narrow]}>{props.children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function PageHeader(props: { title: string; subtitle?: string; children?: ReactNode }) {
  const compact = useBreakpoint() === 'mobile';
  return (
    <View style={[styles.header, compact && styles.headerCompact]}>
      <View style={[styles.headerText, compact && styles.headerTextCompact]}>
        <AppText variant={compact ? 'displayCompact' : 'display'} headingLevel={1}>
          {props.title}
        </AppText>
        {props.subtitle && <AppText color="inkMuted">{props.subtitle}</AppText>}
      </View>
      {props.children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: {
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    marginHorizontal: 'auto',
    gap: spacing.xl,
  },
  narrow: { maxWidth: layout.formMaxWidth },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl },
  headerCompact: { flexDirection: 'column', alignItems: 'stretch', gap: spacing.lg },
  headerText: { flex: 1, gap: spacing.xs },
  headerTextCompact: { flex: undefined },
});
