import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Appear } from '@/components/common/motion';
import { radius, shelfColors, spacing } from '@/constants/theme';
import type { StorageLocation } from '@/services/inventory';

/** Tall enough for a drawing with room above its head. */
export const SHELF_HEIGHT = 112;
const EDGE = 7;

/**
 * Food on shelves, as many to a shelf as `columns`. The children are tiles whose picture stands on the
 * shelf, with the words under it like the labels in a store.
 */
export function Shelves(props: {
  label: string;
  place: StorageLocation;
  columns: number;
  children: ReactNode;
}) {
  const { place, columns } = props;
  const { back, edge } = shelfColors[place];
  const items = Children.toArray(props.children);
  const lines = Array.from({ length: Math.ceil(items.length / columns) }, (_, line) =>
    items.slice(line * columns, (line + 1) * columns),
  );
  return (
    <View role="list" aria-label={props.label} style={[styles.cabinet, { backgroundColor: back }]}>
      {lines.map((line, index) => (
        <View key={index} role="presentation" style={styles.line}>
          <View aria-hidden style={[styles.edge, { backgroundColor: edge }]} />
          {line.map((item, place) => (
            <Appear
              key={place}
              role="presentation"
              index={index * columns + place}
              style={{ width: `${100 / columns}%` }}
            >
              {item}
            </Appear>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cabinet: { borderRadius: radius.card, overflow: 'hidden', paddingBottom: spacing.sm },
  line: { flexDirection: 'row' },
  edge: { position: 'absolute', left: 0, right: 0, top: SHELF_HEIGHT, height: EDGE },
});
