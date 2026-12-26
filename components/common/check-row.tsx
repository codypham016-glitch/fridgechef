import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { CheckMark } from './check-mark';
import { Touchable } from './touchable';

/** A choice that is on or off, with a line about what it does. Belongs in a list. */
export function CheckRow(props: {
  label: string;
  detail?: string;
  checked: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Touchable
      role="checkbox"
      aria-checked={props.checked}
      disabled={props.disabled}
      onPress={props.onPress}
      baseStyle={styles.row}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <CheckMark checked={props.checked} />
      <View style={styles.text}>
        <AppText variant="strong">{props.label}</AppText>
        {props.detail && <AppText variant="label">{props.detail}</AppText>}
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  active: { backgroundColor: colors.neutral },
  text: { flex: 1, minWidth: 0 },
});
