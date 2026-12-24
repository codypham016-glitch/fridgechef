import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Field } from './field';
import { Touchable } from './touchable';

type Option<V extends string> = { value: V; label: string };

type ChoiceChipsProps<V extends string> = {
  label: string;
  hint?: string;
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
    <Field label={props.label} hint={props.hint} group={props.multiple ? 'group' : 'radiogroup'}>
      <View style={styles.row}>
        {props.options.map((option) => {
          const selected = props.multiple
            ? props.value.includes(option.value)
            : props.value === option.value;
          return (
            <Touchable
              key={option.value}
              role={props.multiple ? 'checkbox' : 'radio'}
              aria-checked={selected}
              accessibilityLabel={option.label}
              onPress={() => toggle(option.value)}
              baseStyle={[styles.chip, selected && styles.selected]}
              hoverStyle={selected ? styles.selectedHover : styles.hover}
            >
              {selected && (
                <Check size={16} strokeWidth={2.75} color={colors.onForest} aria-hidden />
              )}
              <AppText variant="label" color={selected ? 'onForest' : 'ink'}>
                {option.label}
              </AppText>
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
    paddingHorizontal: spacing.lg - 2,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: colors.controlBorder,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hover: { backgroundColor: colors.sage },
  selected: { backgroundColor: colors.forest, borderColor: colors.forest },
  selectedHover: { backgroundColor: colors.forestHover },
});
