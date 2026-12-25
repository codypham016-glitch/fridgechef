import { ScrollView, StyleSheet } from 'react-native';

import { colors, isDark, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Touchable } from './touchable';

/** One choice out of a few, on the header or, with `onSheet`, on the page under it. Scrolls sideways when the words are long. */
export function PillTabs<V extends string>(props: {
  label: string;
  options: readonly { value: V; label: string }[];
  value: V;
  onChange: (value: V) => void;
  onSheet?: boolean;
  /** Uses more lines instead of scrolling, for many options where there is no finger to swipe. */
  wrap?: boolean;
}) {
  const { onSheet = false, wrap = false } = props;
  return (
    <ScrollView
      horizontal
      role="radiogroup"
      aria-label={props.label}
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={[styles.row, wrap && styles.wrap]}
    >
      {props.options.map((option) => {
        const selected = option.value === props.value;
        const textColor = onSheet
          ? selected
            ? 'white'
            : 'ink'
          : selected
            ? isDark
              ? 'night'
              : 'white'
            : 'onHeaderLift';
        return (
          <Touchable
            squish
            key={option.value}
            role="radio"
            aria-checked={selected}
            accessibilityLabel={option.label}
            onPress={() => props.onChange(option.value)}
            baseStyle={[
              styles.pill,
              selected && styles.selected,
              onSheet && styles.pillOnSheet,
              onSheet && selected && styles.selectedOnSheet,
            ]}
            hoverStyle={styles.hover}
          >
            <AppText variant="strong" color={textColor}>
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
  // Shrinks to the strip, or there would be nothing to wrap at.
  wrap: { flexWrap: 'wrap', flexShrink: 1, width: '100%' },
  row: { flexGrow: 1, paddingHorizontal: spacing.lg, gap: spacing.sm },
  pill: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.headerLift,
  },
  selected: { backgroundColor: isDark ? colors.orange : colors.forest },
  pillOnSheet: { backgroundColor: colors.raised, borderWidth: 1, borderColor: colors.edge },
  selectedOnSheet: { backgroundColor: colors.forest, borderColor: colors.forest },
  hover: { opacity: 0.85 },
});
