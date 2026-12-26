import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { CheckMark } from '@/components/common/check-mark';
import { useSpringTo } from '@/components/common/motion';
import { Touchable } from '@/components/common/touchable';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { categoryOf, type Starter, starters } from '@/features/inventory/starters';
import type { IngredientCategory } from '@/services/inventory';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { FoodPicture, tileColor } from './food-picture';

const FIRST = 12;

/** Everyday foods to tick by tapping their picture. */
export function FoodToggles(props: {
  label: string;
  value: readonly Starter[];
  onChange: (value: Starter[]) => void;
}) {
  const { value, onChange } = props;
  const mobile = useBreakpoint() === 'mobile';
  const [all, setAll] = useState(false);
  // What is ticked stays in sight.
  const shown = starters.filter((name, index) => all || index < FIRST || value.includes(name));
  return (
    <View style={styles.container}>
      <View role="group" aria-label={props.label} style={styles.grid}>
        {shown.map((name) => (
          <View key={name} style={[styles.cell, { width: mobile ? '33.33%' : '25%' }]}>
            <FoodToggle
              name={name}
              category={categoryOf(name)}
              chosen={value.includes(name)}
              size={mobile ? 72 : 84}
              onPress={() =>
                onChange(
                  value.includes(name) ? value.filter((other) => other !== name) : [...value, name],
                )
              }
            />
          </View>
        ))}
      </View>
      {!all && shown.length < starters.length && (
        <Button variant="text" label="Show more foods" onPress={() => setAll(true)} />
      )}
    </View>
  );
}

/** One food as a big checkbox. */
export function FoodToggle(props: {
  name: string;
  category: IngredientCategory;
  /** Small print under the name. */
  note?: string | null;
  chosen: boolean;
  /** Ticking takes the food away instead of picking it. */
  leaves?: boolean;
  size: number;
  onPress: () => void;
}) {
  const { name, category, note, chosen, leaves = false } = props;
  const away = leaves && chosen;
  const spring = useSpringTo('transform');
  return (
    <Touchable
      squish
      role="checkbox"
      aria-checked={chosen}
      accessibilityLabel={note ? `${name}, ${note}` : name}
      onPress={props.onPress}
      baseStyle={[
        styles.tile,
        { backgroundColor: tileColor(name, category) },
        chosen && styles.chosen,
      ]}
      hoverStyle={styles.hover}
    >
      <Animated.View
        style={[
          { transform: [{ scale: away ? 0.7 : chosen ? 1.1 : 0.95 }] },
          spring,
          away && styles.away,
        ]}
      >
        <FoodPicture
          name={name}
          category={category}
          size={props.size}
          mood={chosen !== leaves ? 'happy' : undefined}
        />
      </Animated.View>
      <AppText style={styles.name}>{name}</AppText>
      {note && (
        <AppText variant="label" color="ink" style={styles.note}>
          {note}
        </AppText>
      )}
      <View style={styles.mark}>
        <CheckMark checked={chosen} />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -5 },
  cell: { padding: 5 },
  tile: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderRadius: radius.card,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  chosen: { borderColor: colors.leaf },
  away: { opacity: 0.35 },
  hover: { opacity: 0.9 },
  name: { fontFamily: fonts.display, fontSize: 16, lineHeight: 20, textAlign: 'center' },
  note: { textAlign: 'center' },
  mark: {
    position: 'absolute',
    top: 6,
    right: 6,
    borderRadius: 8,
    backgroundColor: colors.raised,
  },
});
