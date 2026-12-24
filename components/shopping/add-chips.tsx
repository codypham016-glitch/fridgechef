import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

/** Names that go on the list with one tap. */
export function AddChips(props: {
  label: string;
  names: readonly string[];
  onAdd: (name: string) => void;
}) {
  return (
    <View role="group" aria-label={props.label} style={styles.row}>
      {props.names.map((name) => (
        <Touchable
          key={name}
          accessibilityRole="button"
          accessibilityLabel={`Add ${name}`}
          onPress={() => props.onAdd(name)}
          baseStyle={styles.chip}
          hoverStyle={styles.active}
          pressedStyle={styles.active}
        >
          <Plus size={16} color={colors.inkSoft} aria-hidden />
          <AppText style={styles.name}>{name}</AppText>
        </Touchable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: MIN_TOUCH_TARGET,
    maxWidth: '100%',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  active: { backgroundColor: colors.neutral },
  name: { flexShrink: 1 },
});
