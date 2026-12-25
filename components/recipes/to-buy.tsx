import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { FoodPicture } from '@/components/inventory/food-picture';
import { spacing } from '@/constants/theme';
import type { IngredientCategory } from '@/services/inventory';

/** More than this and the words need the room. */
const PICTURED = 3;

/** What a dish still needs, each product as its own picture beside the words. */
export function ToBuy(props: {
  foods: readonly { name: string; category: IngredientCategory }[];
  /** Says it in words, because the pictures are decorative. */
  text: string;
}) {
  return (
    <View style={styles.line}>
      <View style={styles.pictures}>
        {props.foods.slice(0, PICTURED).map(({ name, category }) => (
          <FoodPicture key={name} name={name} category={category} size={44} />
        ))}
      </View>
      <AppText variant="strong" style={styles.text}>
        {props.text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xs },
  pictures: { flexDirection: 'row', gap: spacing.xs },
  text: { flex: 1 },
});
