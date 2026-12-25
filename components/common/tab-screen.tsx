import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, isDark, layout, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Appear } from './motion';
import { OfflineNote } from './offline-note';

/** One of the main sections: a sunny header, and a light sheet that rounds up over it. */
export function TabScreen(props: {
  title: string;
  /** Takes the place of the title's line. It must hold the page's level 1 heading. */
  hero?: ReactNode;
  /** Small print above the title. */
  above?: string;
  /** One honest line about what is in the section. */
  summary?: string | false;
  /** At the right end of the title's line. */
  actions?: ReactNode;
  /** Search, filters or an add field, in the header under the title. */
  tools?: ReactNode;
  /** Stays in the bottom corner while the page scrolls. */
  floating?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {focused && <StatusBar style={isDark ? 'light' : 'dark'} />}
      <ScrollView
        role="main"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.header, { paddingTop: insets.top + spacing.lg }]}>
          <View style={styles.overscroll} />
          <View style={styles.column}>
            {props.above && (
              <AppText variant="label" color="headerSoft">
                {props.above}
              </AppText>
            )}
            {props.hero ?? (
              <View style={styles.titleLine}>
                <AppText variant="title" color="onHeader" headingLevel={1} style={styles.title}>
                  {props.title}
                </AppText>
                {props.actions && <View style={styles.actions}>{props.actions}</View>}
              </View>
            )}
            {props.summary && <AppText color="headerSoft">{props.summary}</AppText>}
            {props.tools && <View style={styles.tools}>{props.tools}</View>}
          </View>
        </View>
        <Appear style={styles.sheet}>
          <View
            style={[
              styles.column,
              { paddingBottom: props.floating ? spacing.xxxl * 2 : spacing.xxxl },
            ]}
          >
            <OfflineNote />
            {props.children}
          </View>
        </Appear>
      </ScrollView>
      {props.floating && (
        <View role="region" aria-label="Shortcut" style={styles.floating}>
          <Appear from="pop" index={7}>
            {props.floating}
          </Appear>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1 },
  header: { backgroundColor: colors.header, paddingBottom: radius.sheet + spacing.lg },
  /** Keeps the color going when the page is pulled down. */
  overscroll: {
    position: 'absolute',
    bottom: '100%',
    left: 0,
    right: 0,
    height: 600,
    backgroundColor: colors.header,
  },
  column: {
    width: '100%',
    maxWidth: layout.page,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  titleLine: {
    minHeight: 44,
    flexDirection: 'row',
    // With large text the button goes under the title.
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: { flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tools: { marginTop: spacing.md, gap: spacing.md },
  sheet: {
    flexGrow: 1,
    marginTop: -radius.sheet,
    paddingTop: spacing.lg,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.paper,
  },
  floating: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
});
