import type { Href } from 'expo-router';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { useOnline } from '@/services/online';

import { AppText } from './app-text';
import { Pulse } from './motion';
import { Touchable } from './touchable';

/** A titled part of a page. */
export function Section(props: {
  title: string;
  space?: 'none' | 'sm' | 'lg' | 'xl' | 'xxl' | 'xxxl';
  /** Sits at the right end of the heading's line. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  const { title, space = 'xl', aside, children } = props;
  return (
    <View
      role="region"
      aria-label={title}
      style={{ marginTop: space === 'none' ? 0 : spacing[space] }}
    >
      <View style={styles.heading}>
        <AppText variant="heading" headingLevel={2} style={styles.headingText}>
          {title}
        </AppText>
        {aside}
      </View>
      {children}
    </View>
  );
}

/** A white card of rows with hairlines between them. */
export function ListCard({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <View style={styles.card}>
      <View role="list" aria-label={label} style={styles.rows}>
        {children}
      </View>
    </View>
  );
}

type RowProps = {
  title: string;
  /** Small print under the title. */
  detail?: ReactNode;
  /** A photo or icon before the title. */
  start?: ReactNode;
  /** Right-aligned. Amounts and dates belong here, in `label`. */
  end?: ReactNode;
  href?: Href;
  /** For a row that chooses something on the same screen. */
  onPress?: () => void;
};

export function ListRow({ title, detail, start, end, href, onPress }: RowProps) {
  const content = (
    <>
      {start}
      <View style={styles.rowText}>
        <AppText variant={start ? 'strong' : 'body'}>{title}</AppText>
        {detail}
      </View>
      {end && <View style={styles.rowEnd}>{end}</View>}
      {href && <ChevronRight size={18} color={colors.inkSoft} aria-hidden />}
    </>
  );
  return (
    <View role="listitem" style={styles.item}>
      {href || onPress ? (
        <Touchable
          {...(href ? { href } : { onPress, accessibilityRole: 'button' as const })}
          baseStyle={styles.row}
          hoverStyle={styles.rowActive}
          pressedStyle={styles.rowActive}
        >
          {content}
        </Touchable>
      ) : (
        <View style={styles.row}>{content}</View>
      )}
    </View>
  );
}

/** The shape of a list that is still loading. */
export function LoadingRows({ count }: { count: number }) {
  // Loading would never end.
  if (!useOnline()) return <AppText>This shows once you&apos;re back online.</AppText>;
  return (
    <View role="status" aria-label="Loading" style={styles.card}>
      <Pulse>
        <View style={styles.rows}>
          {Array.from({ length: count }, (_, index) => (
            <View key={index} style={[styles.item, styles.row]}>
              <View style={styles.blankPhoto} />
              <View style={[styles.blankText, { width: index % 2 === 0 ? '48%' : '34%' }]} />
            </View>
          ))}
        </View>
      </Pulse>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headingText: { flexShrink: 1 },
  card: { borderRadius: radius.card, backgroundColor: colors.raised, overflow: 'hidden' },
  /** Tucks the last row's hairline under the edge of the card. */
  rows: { marginBottom: -1 },
  item: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  row: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowActive: { backgroundColor: colors.neutral },
  rowText: { flex: 1, minWidth: 0 },
  rowEnd: { flexShrink: 1, maxWidth: '55%', alignItems: 'flex-end' },
  blankPhoto: {
    width: 40,
    height: 40,
    borderRadius: radius.control,
    backgroundColor: colors.neutral,
  },
  blankText: { height: 12, borderRadius: radius.pill, backgroundColor: colors.neutral },
});
