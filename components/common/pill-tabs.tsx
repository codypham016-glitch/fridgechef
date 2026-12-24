import { ScrollView, StyleSheet } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Touchable } from './touchable';

/** One choice out of a few, on the forest header. Scrolls sideways when the words are long. */
export function PillTabs<V extends string>(props: {
  label: string;
  options: readonly { value: V; label: string }[];
  value: V;
  onChange: (value: V) => void;
}) {
  return (
    <ScrollView
      horizontal
      role="radiogroup"
      aria-label={props.label}
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.row}
    >
      {props.options.map((option) => {
        const selected = option.value === props.value;
        return (
          <Touchable
            key={option.value}
            role="radio"
            aria-checked={selected}
            accessibilityLabel={option.label}
            onPress={() => props.onChange(option.value)}
            baseStyle={[styles.pill, selected && styles.selected]}
            hoverStyle={styles.hover}
          >
            <AppText variant="strong" color={selected ? 'forest' : 'raised'}>
              {option.label}
            </AppText>
          </Touchable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { marginHorizontal: -spacing.lg },
  row: { flexGrow: 1, paddingHorizontal: spacing.lg, gap: spacing.sm },
  pill: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.forestLift,
  },
  selected: { backgroundColor: colors.raised },
  hover: { opacity: 0.85 },
});
