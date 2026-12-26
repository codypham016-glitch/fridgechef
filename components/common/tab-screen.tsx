import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import UserRound from 'lucide-react-native/icons/user-round';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layout, rooms, spacing, type Room } from '@/constants/theme';
import { useBarClearance } from '@/hooks/use-bar-clearance';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { AppText } from './app-text';
import { Awning } from './awning';
import { IconButton } from './icon-button';
import { Appear } from './motion';
import { OfflineNote } from './offline-note';

/** One of the main sections, in the color of its room: a wall with the title, an awning, and the floor. */
export function TabScreen(props: {
  room: Room;
  title: string;
  /** Small print above the title. */
  above?: string;
  /** One honest line about what is in the section. */
  summary?: string | false;
  /** At the right end of the title's line. */
  actions?: ReactNode;
  /** Search, filters or an add field, in the header under the title. */
  tools?: ReactNode;
  /** Without the way to Profile, on a page that covers the navigation. */
  away?: boolean;
  /** Stays in the bottom corner while the page scrolls. */
  floating?: ReactNode;
  /** Beside the title, standing on the awning. */
  figure?: ReactNode;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const clearance = useBarClearance();
  const mobile = useBreakpoint() === 'mobile';
  // On wider screens it is in the navigation.
  const toProfile = mobile && !props.away && props.room !== 'me';
  const actions = props.actions && <View style={styles.actions}>{props.actions}</View>;
  const { wall, floor } = rooms[props.room];
  return (
    <KeyboardAvoidingView
      style={[styles.page, { backgroundColor: floor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {focused && <StatusBar style="dark" />}
      <ScrollView
        role="main"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scroll}
      >
        <View
          style={[
            styles.wall,
            { backgroundColor: wall, paddingTop: insets.top + (mobile ? spacing.lg : spacing.xl) },
          ]}
        >
          <View style={[styles.overscroll, { backgroundColor: wall }]} />
          <View style={[styles.column, styles.front]}>
            <View style={styles.words}>
              {props.above && (
                <AppText variant="strong" color="headerSoft">
                  {props.above}
                </AppText>
              )}
              <View style={[styles.titleLine, toProfile && styles.corner]}>
                <AppText
                  variant={mobile ? 'display' : 'hero'}
                  color="onHeader"
                  headingLevel={1}
                  style={styles.title}
                >
                  {props.title}
                </AppText>
                {!toProfile && actions}
                {toProfile && (
                  <IconButton onHeader icon={UserRound} label="Profile" href="/profile" />
                )}
              </View>
              {props.summary && <AppText color="headerSoft">{props.summary}</AppText>}
              {toProfile && actions}
              {props.tools && (
                <View style={[styles.tools, mobile && !!props.figure && styles.besideFigure]}>
                  {props.tools}
                </View>
              )}
            </View>
            {props.figure && <View style={mobile && styles.inCorner}>{props.figure}</View>}
          </View>
        </View>
        <Awning room={props.room} />
        <Appear style={[styles.column, styles.floor, { paddingBottom: clearance }]}>
          <OfflineNote />
          {props.children}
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
  page: { flex: 1 },
  scroll: { flexGrow: 1 },
  wall: { paddingBottom: spacing.lg },
  /** Keeps the color going when the page is pulled down. */
  overscroll: { position: 'absolute', bottom: '100%', left: 0, right: 0, height: 600 },
  column: {
    width: '100%',
    maxWidth: layout.page,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  front: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xl },
  words: { flex: 1, minWidth: 0, gap: spacing.xs },
  titleLine: {
    minHeight: 48,
    flexDirection: 'row',
    // With large text the buttons go under the title.
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  /** The way to Profile stays in the corner beside a long title. */
  corner: { flexWrap: 'nowrap', alignItems: 'flex-start' },
  title: { flexShrink: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  /** On a phone the title has the full width, and the figure stands beside what is under it. */
  inCorner: { position: 'absolute', right: spacing.lg, bottom: -spacing.lg },
  besideFigure: { minHeight: 92, paddingRight: 116, justifyContent: 'center' },
  tools: { marginTop: spacing.md, gap: spacing.md },
  floating: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
  floor: { paddingTop: spacing.lg },
});
