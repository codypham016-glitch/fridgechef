import { Children, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Appear } from '@/components/common/motion';
import { breakpointFor } from '@/hooks/use-breakpoint';

const GAP = 10;

/** Fewer columns on narrow phones and with large text, so names are never squeezed. */
function columnsFor(width: number, fontScale: number, large: boolean) {
  const columns = large
    ? { mobile: 1, tablet: 2, desktop: 3 }[breakpointFor(width)]
    : { mobile: width < 350 ? 2 : 3, tablet: 4, desktop: 6 }[breakpointFor(width)];
  return fontScale > 1.3 ? Math.ceil(columns / 2) : columns;
}

/** Tiles of equal width, as many to a line as fit well. */
export function Grid(props: {
  label: string;
  /** For cards with more to read than a name. */
  large?: boolean;
  children: ReactNode;
}) {
  const { label, large = false, children } = props;
  const { width, fontScale } = useWindowDimensions();
  const columnWidth = `${100 / columnsFor(width, fontScale, large)}%` as const;
  return (
    <View role="list" aria-label={label} style={styles.grid}>
      {Children.map(children, (child, index) => (
        <Appear role="presentation" index={index} style={[styles.cell, { width: columnWidth }]}>
          {child}
        </Appear>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -GAP / 2 },
  cell: { padding: GAP / 2 },
});
