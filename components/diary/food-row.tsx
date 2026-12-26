import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { IconButton } from '@/components/common/icon-button';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import { formatCalories } from '@/features/diary/diary';

/** Something to eat. Its plus writes it down at once in this amount, and the rest opens it. */
export function FoodRow(props: {
  title: string;
  portion: string | null;
  calories: number | null;
  onOpen?: () => void;
  onAdd: () => void;
  adding: boolean;
}) {
  const { title, portion, calories } = props;
  const detail = [
    portion,
    calories === null ? 'calories not known' : `${formatCalories(calories)} calories`,
  ]
    .filter(Boolean)
    .join(', ');
  const words = (
    <>
      <AppText variant="strong">{title}</AppText>
      <AppText variant="label">{detail}</AppText>
    </>
  );
  return (
    <View role="listitem" style={styles.item}>
      {props.onOpen ? (
        <Touchable
          accessibilityRole="button"
          onPress={props.onOpen}
          baseStyle={styles.words}
          hoverStyle={styles.active}
          pressedStyle={styles.active}
        >
          {words}
        </Touchable>
      ) : (
        <View style={styles.words}>{words}</View>
      )}
      <IconButton
        icon={Plus}
        label={`Add ${title}`}
        disabled={props.adding}
        onPress={props.onAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  words: {
    flex: 1,
    minWidth: 0,
    minHeight: 60,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
  },
  active: { backgroundColor: colors.neutral },
});
