import type { Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, MIN_TOUCH_TARGET, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Touchable } from './touchable';

/** A titled part of a page. The space above sets the rhythm, so choose it for each section. */
export function Section(props: {
  title: string;
  space?: 'none' | 'lg' | 'xl' | 'xxl' | 'xxxl';
  /** Sits at the right end of the heading's line. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  const { title, space = 'xxl', aside, children } = props;
  return (
    <View
      role="region"
      aria-label={title}
      style={{ marginTop: space === 'none' ? 0 : spacing[space] }}
    >
      <View style={styles.heading}>
        <AppText variant="mono" headingLevel={2} style={styles.headingText}>
          {title}
        </AppText>
        {aside}
      </View>
      {children}
    </View>
  );
}

/** Ruled rows running to the edges of the page. */
export function LedgerList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <View role="list" aria-label={label} style={styles.list}>
      {children}
    </View>
  );
}

type RowProps = {
  title: string;
  /** Small print under the title. */
  detail?: ReactNode;
  /** Right-aligned. Numbers and dates belong here, in `mono`. */
  end?: ReactNode;
  href?: Href;
};

export function LedgerRow({ title, detail, end, href }: RowProps) {
  const content = (
    <>
      <View style={styles.rowText}>
        <AppText>{title}</AppText>
        {detail}
      </View>
      {end && <View style={styles.rowEnd}>{end}</View>}
    </>
  );
  return (
    <View role="listitem" style={styles.item}>
      {href ? (
        <Touchable
          href={href}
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

/** Blank ruled lines: a page waiting to be written on. */
export function BlankLines({ count, loading = false }: { count: number; loading?: boolean }) {
  return (
    <View
      {...(loading ? { role: 'status', 'aria-label': 'Loading' } : { 'aria-hidden': true })}
      style={styles.list}
    >
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.blank} />
      ))}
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
  /** One rule where two lists meet, not two. */
  list: {
    marginTop: -1,
    marginHorizontal: -spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  item: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  row: {
    minHeight: MIN_TOUCH_TARGET + 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.md,
  },
  rowActive: { backgroundColor: colors.raised },
  rowText: { flex: 1, minWidth: 0 },
  rowEnd: { flexShrink: 1, maxWidth: '55%', alignItems: 'flex-end' },
  blank: { height: MIN_TOUCH_TARGET + 8, borderBottomWidth: 1, borderBottomColor: colors.rule },
});
