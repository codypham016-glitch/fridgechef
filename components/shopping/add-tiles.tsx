import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Appear } from '@/components/common/motion';
import { Touchable } from '@/components/common/touchable';
import { foodLooks, FoodPicture } from '@/components/inventory/food-picture';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { categoryOf } from '@/features/inventory/starters';

/** Foods that go on the list with one tap, as pictures. A tapped one leaves, and the next comes in. */
export function AddTiles(props: {
  label: string;
  names: readonly string[];
  /** To a line. */
  columns: number;
  onAdd: (name: string) => void;
}) {
  return (
    <View role="group" aria-label={props.label} style={styles.grid}>
      {props.names.map((name, index) => (
        <Appear
          key={name}
          leaves
          from="pop"
          index={index}
          style={[styles.cell, { width: `${100 / props.columns}%` }]}
        >
          <Touchable
            squish
            accessibilityRole="button"
            accessibilityLabel={`Add ${name}`}
            onPress={() => props.onAdd(name)}
            baseStyle={[styles.tile, { backgroundColor: foodLooks[categoryOf(name)].color.tile }]}
            hoverStyle={styles.active}
            pressedStyle={styles.active}
          >
            <FoodPicture name={name} category={categoryOf(name)} size={76} />
            <AppText style={styles.name}>{name}</AppText>
            <View style={styles.plus}>
              <Plus size={16} color={colors.night} strokeWidth={2.6} aria-hidden />
            </View>
          </Touchable>
        </Appear>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -5 },
  cell: { padding: 5 },
  tile: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderRadius: radius.card,
  },
  active: { opacity: 0.9 },
  name: { fontFamily: fonts.display, fontSize: 16, lineHeight: 20, textAlign: 'center' },
  plus: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.orange,
  },
});
