import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/common/app-text';
import { CheckMark } from '@/components/common/check-mark';
import { useSpringTo } from '@/components/common/motion';
import { Touchable } from '@/components/common/touchable';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { categoryOf, type Starter, starters } from '@/features/inventory/starters';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { foodLooks, FoodPicture } from './food-picture';

/** Everyday foods to tick by tapping their picture. */
export function FoodToggles(props: {
  label: string;
  value: readonly Starter[];
  onChange: (value: Starter[]) => void;
}) {
  const { value, onChange } = props;
  const mobile = useBreakpoint() === 'mobile';
  return (
    <View role="group" aria-label={props.label} style={styles.grid}>
      {starters.map((name) => (
        <View key={name} style={[styles.cell, { width: mobile ? '33.33%' : '25%' }]}>
          <Toggle
            name={name}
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
  );
}

function Toggle(props: { name: Starter; chosen: boolean; size: number; onPress: () => void }) {
  const { name, chosen } = props;
  const spring = useSpringTo('transform');
  const category = categoryOf(name);
  return (
    <Touchable
      squish
      role="checkbox"
      aria-checked={chosen}
      accessibilityLabel={name}
      onPress={props.onPress}
      baseStyle={[
        styles.tile,
        { backgroundColor: foodLooks[category].color.tile },
        chosen && styles.chosen,
      ]}
      hoverStyle={styles.hover}
    >
      <Animated.View style={[{ transform: [{ scale: chosen ? 1.1 : 0.95 }] }, spring]}>
        <FoodPicture
          name={name}
          category={category}
          size={props.size}
          mood={chosen ? 'happy' : undefined}
        />
      </Animated.View>
      <AppText style={styles.name}>{name}</AppText>
      <View style={styles.mark}>
        <CheckMark checked={chosen} />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -5 },
  cell: { padding: 5 },
  tile: {
    alignItems: 'center',
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderRadius: radius.card,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  chosen: { borderColor: colors.leaf },
  hover: { opacity: 0.9 },
  name: { fontFamily: fonts.display, fontSize: 16, lineHeight: 20, textAlign: 'center' },
  mark: {
    position: 'absolute',
    top: 6,
    right: 6,
    borderRadius: 8,
    backgroundColor: colors.raised,
  },
});
