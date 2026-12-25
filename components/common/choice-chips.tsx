import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Field } from './field';
import { Touchable } from './touchable';

type Option<V extends string> = { value: V; label: string };

type ChoiceChipsProps<V extends string> = {
  label: string;
  /** Leaves the label to screen readers when a heading above already says it. */
  hideLabel?: boolean;
  options: readonly Option<V>[];
} & (
  | { multiple?: false; value: V | null; onChange: (value: V) => void }
  | { multiple: true; value: readonly V[]; onChange: (value: V[]) => void }
);

/** Pick one (radio buttons) or several (checkboxes). */
export function ChoiceChips<V extends string>(props: ChoiceChipsProps<V>) {
  function toggle(option: V) {
    if (!props.multiple) return props.onChange(option);
    props.onChange(
      props.value.includes(option)
        ? props.value.filter((value) => value !== option)
        : [...props.value, option],
    );
  }

  return (
    <Field
      label={props.label}
      hideLabel={props.hideLabel}
      group={props.multiple ? 'group' : 'radiogroup'}
    >
      <View style={styles.row}>
        {props.options.map((option) => {
          const selected = props.multiple
            ? props.value.includes(option.value)
            : props.value === option.value;
          return (
            <Touchable
              squish
              key={option.value}
              role={props.multiple ? 'checkbox' : 'radio'}
              aria-checked={selected}
              accessibilityLabel={option.label}
              onPress={() => toggle(option.value)}
              baseStyle={[styles.chip, selected && styles.selected]}
              hoverStyle={styles.hover}
            >
              {selected && <Check size={16} color={colors.white} aria-hidden />}
              <AppText color={selected ? 'white' : 'ink'}>{option.label}</AppText>
            </Touchable>
          );
        })}
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  hover: { borderColor: colors.ink },
  selected: { backgroundColor: colors.forest, borderColor: colors.forest },
});
