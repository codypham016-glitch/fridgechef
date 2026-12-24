import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/constants/theme';

import { AppText } from './app-text';
import { Field } from './field';
import { IconButton } from './icon-button';

export function Stepper(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  /** Text for the current value, e.g. "3 people". */
  format: (value: number) => string;
  onChange: (value: number) => void;
}) {
  return (
    <Field label={props.label} group="group">
      <View style={styles.row}>
        <IconButton
          icon={Minus}
          label="Fewer"
          disabled={props.value <= props.min}
          onPress={() => props.onChange(props.value - 1)}
        />
        <AppText variant="bodyStrong" style={styles.value} aria-live="polite">
          {props.format(props.value)}
        </AppText>
        <IconButton
          icon={Plus}
          label="More"
          disabled={props.value >= props.max}
          onPress={() => props.onChange(props.value + 1)}
        />
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  row: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: colors.controlBorder,
    backgroundColor: colors.surface,
  },
  value: { minWidth: 96, textAlign: 'center' },
});
