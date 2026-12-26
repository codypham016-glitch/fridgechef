import { Image } from 'expo-image';
import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { Appear } from '@/components/common/motion';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import type { MealPhoto } from '@/constants/meal-photos';
import { colors, radius } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';

/** More than this and the photo disappears behind them. */
const STICKERS = 4;

export type Sticker = { name: string; missing: boolean };

/** A photograph of the dish. Decorative, because the dish's name is always beside it. */
export function MealPhotoFrame(props: { photo: MealPhoto; height?: number; ratio?: number }) {
  return (
    <Image
      source={props.photo.image}
      contentFit="cover"
      transition={160}
      aria-hidden
      alt=""
      style={[
        styles.photo,
        props.height ? { height: props.height } : { aspectRatio: props.ratio ?? 4 / 3 },
      ]}
    />
  );
}

/**
 * What goes in, as stickers on the lower edge of a picture: in color when it is at home, faded behind a
 * dashed edge when it isn't. Decorative, because the words beside it say the same.
 */
export function IngredientStickers({
  foods,
  size = 46,
}: {
  foods: readonly Sticker[];
  size?: number;
}) {
  const drawn = foods
    .flatMap((food) => {
      const drawing = findDrawing(food.name);
      return drawing ? [{ ...food, drawing }] : [];
    })
    .filter((food, index, all) => all.findIndex((one) => one.drawing === food.drawing) === index)
    .slice(0, STICKERS);
  return (
    <View aria-hidden style={[styles.stickers, { height: size }]}>
      {drawn.map((food, index) => (
        <Appear key={food.name} from="pop" index={index + 2}>
          <View
            style={[
              styles.sticker,
              { width: size, height: size, marginLeft: index === 0 ? 0 : -size * 0.14 },
              { transform: [{ rotate: `${[-7, 5, -3, 8][index]}deg` }] },
              food.missing && styles.missing,
            ]}
          >
            <View style={food.missing && styles.faded}>
              <FoodDrawing drawing={food.drawing} size={size * 0.7} />
            </View>
            {food.missing && (
              <View style={styles.plus}>
                <Plus size={size * 0.26} strokeWidth={3.4} color={colors.night} />
              </View>
            )}
          </View>
        </Appear>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', backgroundColor: colors.neutral },
  stickers: { flexDirection: 'row', alignItems: 'center' },
  sticker: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: colors.white,
    backgroundColor: colors.sticker,
  },
  missing: { borderStyle: 'dashed', borderColor: colors.edge, backgroundColor: colors.paper },
  faded: { opacity: 0.5 },
  plus: {
    position: 'absolute',
    right: -5,
    bottom: -5,
    padding: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
  },
});
