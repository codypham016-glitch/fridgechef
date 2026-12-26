import { StyleSheet, View } from 'react-native';

import { FoodDrawing } from '@/components/inventory/food-drawing';
import { colors, radius } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';

/** The two foods of a lesson, one leaning on the other. Decorative. */
export function LessonPicture({ foods, size }: { foods: readonly string[]; size: number }) {
  const [back, front] = foods.map((name) => findDrawing(name));
  return (
    <View aria-hidden style={[styles.plate, { width: size, height: size * 0.8 }]}>
      {back && (
        <View style={[styles.food, styles.back]}>
          <FoodDrawing drawing={back} size={size * 0.5} />
        </View>
      )}
      {front && (
        <View style={[styles.food, styles.front]}>
          <FoodDrawing drawing={front} size={size * 0.58} mood="happy" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  plate: { flexShrink: 0, borderRadius: radius.card, backgroundColor: colors.orangeTint },
  food: { position: 'absolute' },
  back: { left: '6%', top: '8%', transform: [{ rotate: '-12deg' }] },
  front: { right: '4%', bottom: '4%', transform: [{ rotate: '6deg' }] },
});
