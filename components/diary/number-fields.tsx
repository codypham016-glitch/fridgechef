import { StyleSheet, View } from 'react-native';

import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';

const macros = [
  ['protein', 'Protein, g'],
  ['carbs', 'Carbs, g'],
  ['fat', 'Fat, g'],
] as const;
type NumberKey = 'calories' | (typeof macros)[number][0];

/** Calories, and protein, carbs and fat beside each other. All of them can stay blank. */
export function NumberFields(props: {
  values: Record<NumberKey, string>;
  errors: Partial<Record<NumberKey, string>>;
  onChange: (key: NumberKey, value: string) => void;
  onSubmit: () => void;
}) {
  const { values, errors, onChange, onSubmit } = props;
  return (
    <>
      <TextField
        label="Calories"
        hint="Optional. Leave it blank when you don't know."
        inputMode="decimal"
        value={values.calories}
        onChangeText={(value) => onChange('calories', value)}
        error={errors.calories}
        onSubmitEditing={onSubmit}
      />
      <View style={styles.three}>
        {macros.map(([key, label]) => (
          <View key={key} style={styles.third}>
            <TextField
              label={label}
              inputMode="decimal"
              value={values[key]}
              onChangeText={(value) => onChange(key, value)}
              error={errors[key]}
              onSubmitEditing={onSubmit}
            />
          </View>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  three: { flexDirection: 'row', gap: spacing.md },
  third: { flex: 1, minWidth: 0 },
});
