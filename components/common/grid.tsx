import { Children, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Appear } from '@/components/common/motion';
import { spacing } from '@/constants/theme';
import { breakpointFor } from '@/hooks/use-breakpoint';

export const GRID_GAP = 10;

/** Fewer columns on narrow phones and with large text, so names are never squeezed. */
function columnsFor(width: number, fontScale: number, large: boolean) {
  const columns = large
    ? { mobile: 1, tablet: 2, desktop: 3 }[breakpointFor(width)]
    : { mobile: width < 350 ? 2 : 3, tablet: 4, desktop: 6 }[breakpointFor(width)];
  return fontScale > 1.3 ? Math.ceil(columns / 2) : columns;
}

/** How many tiles fit well on a line of the whole page. */
export function useGridColumns(large = false) {
  const { width, fontScale } = useWindowDimensions();
  return columnsFor(width, fontScale, large);
}

/** Tiles of equal width, as many to a line as fit well. */
export function Grid(props: {
  label: string;
  /** For cards with more to read than a name. */
  large?: boolean;
  /** For a grid that has only part of the page. */
  columns?: number;
  children: ReactNode;
}) {
  const { label, large = false, children } = props;
  const fitting = useGridColumns(large);
  const columnWidth = `${100 / (props.columns ?? fitting)}%` as const;
  return (
    <View role="list" aria-label={label} style={[styles.grid, large && styles.airy]}>
      {Children.map(children, (child, index) => (
        <Appear
          role="presentation"
          index={index}
          style={[styles.cell, large && styles.airyCell, { width: columnWidth }]}
        >
          {child}
        </Appear>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -GRID_GAP / 2 },
  cell: { padding: GRID_GAP / 2 },
  airy: { margin: -spacing.md },
  airyCell: { padding: spacing.md },
});
