import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';
import { formatDate, fromDateKey, toDateKey } from '@/utils/dates';

import { Button } from './button';
import { Field } from './field';

export type DateFieldProps = {
  label: string;
  hint?: string;
  error?: string;
  /** "YYYY-MM-DD", or an empty string for no date. */
  value: string;
  onChange: (value: string) => void;
};

/** iOS and Android. Browsers use date-field.web.tsx. */
export function DateField({ label, hint, error, value, onChange }: DateFieldProps) {
  const date = value ? fromDateKey(value) : new Date();

  function chooseDate() {
    if (Platform.OS === 'ios') {
      onChange(toDateKey(date));
      return;
    }
    DateTimePickerAndroid.open({
      value: date,
      mode: 'date',
      onChange: (event, picked) => {
        if (event.type === 'set' && picked) onChange(toDateKey(picked));
      },
    });
  }

  return (
    <Field label={label} hint={hint} error={error}>
      <View style={styles.row}>
        {value && Platform.OS === 'ios' ? (
          <DateTimePicker
            value={date}
            mode="date"
            display="compact"
            accentColor={colors.forest}
            onChange={(_event, picked) => picked && onChange(toDateKey(picked))}
          />
        ) : (
          <Button
            variant="secondary"
            label={
              value
                ? formatDate(value, { month: 'short', day: 'numeric', year: 'numeric' })
                : 'Choose date'
            }
            onPress={chooseDate}
          />
        )}
        {value !== '' && <Button variant="quiet" label="Clear date" onPress={() => onChange('')} />}
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
});
