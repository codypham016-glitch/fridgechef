import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

/** The box of a checkbox. The pressable row around it carries the role and state. */
export function CheckMark({ checked }: { checked: boolean }) {
  return (
    <View aria-hidden style={[styles.box, checked && styles.checked]}>
      {checked && <Check size={18} color={colors.raised} strokeWidth={3} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 26,
    height: 26,
    flexShrink: 0,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.edge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { borderColor: colors.forest, backgroundColor: colors.forest },
});
