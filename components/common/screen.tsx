import { useRouter, useSegments } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import House from 'lucide-react-native/icons/house';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, rooms, spacing, type Room } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { AppText } from './app-text';
import { Awning } from './awning';
import { Button } from './button';
import { Appear } from './motion';
import { OfflineNote } from './offline-note';

/** Which room a page belongs to, by the start of its address. The rest is at home in Today. */
const roomOf: Record<string, Room> = {
  ingredients: 'kitchen',
  recipes: 'recipes',
  plan: 'recipes',
  cooking: 'recipes',
  lessons: 'recipes',
  'good-for': 'recipes',
  shopping: 'shopping',
  diary: 'me',
  nutrition: 'me',
  settings: 'me',
};

/**
 * A scrolling page for forms and details, in the color of the room it belongs to. The main sections use
 * TabScreen.
 */
export function Screen(props: {
  title?: string;
  /** One line under the title. */
  summary?: string | false | null;
  /** Something else than a title on the wall. */
  top?: ReactNode;
  /** Puts Back and Home at the top. Every page that covers the navigation needs a way out up there. */
  onBack?: () => void;
  /** At the other end of that line. */
  actions?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  const { title, summary, top, onBack, actions, wide, children } = props;
  const insets = useSafeAreaInsets();
  const mobile = useBreakpoint() === 'mobile';
  const room = roomOf[useSegments()[0] ?? ''] ?? 'today';
  const { wall, floor } = rooms[room];
  const column = [styles.content, wide && styles.wide];
  return (
    <KeyboardAvoidingView
      style={[styles.page, { backgroundColor: floor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        role="main"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxxl }}
      >
        <View style={[styles.wall, { backgroundColor: wall, paddingTop: insets.top + spacing.lg }]}>
          <View style={[styles.overscroll, { backgroundColor: wall }]} />
          <View style={column}>
            {onBack && <WayOut onBack={onBack}>{actions}</WayOut>}
            {title && (
              <AppText variant={mobile ? 'title' : 'display'} headingLevel={1} color="onHeader">
                {title}
              </AppText>
            )}
            {summary && <AppText color="headerSoft">{summary}</AppText>}
            {top}
          </View>
        </View>
        <Awning room={room} />
        <Appear style={[...column, styles.floor]}>
          <OfflineNote />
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
        icon={<ArrowLeft size={20} color={colors.onHeader} aria-hidden />}
        onPress={onBack}
      />
      <Button
        variant="text"
        label="Home"
        icon={<House size={20} color={colors.onHeader} aria-hidden />}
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
    marginBottom: spacing.sm,
  },
  actions: { marginLeft: 'auto' },
  page: { flex: 1 },
  wall: { paddingBottom: spacing.lg },
  /** Keeps the color going when the page is pulled down. */
  overscroll: { position: 'absolute', bottom: '100%', left: 0, right: 0, height: 600 },
  floor: { paddingTop: spacing.lg },
  content: {
    width: '100%',
    maxWidth: layout.form,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  /** For a page with two columns. */
  wide: { maxWidth: layout.page },
});
