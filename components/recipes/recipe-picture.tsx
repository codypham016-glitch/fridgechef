import { Image } from 'expo-image';
import Utensils from 'lucide-react-native/icons/utensils';
import { StyleSheet, View } from 'react-native';

import { foodLooks } from '@/components/inventory/food-picture';
import { foodDrawings } from '@/constants/food-drawings';
import { colors, foodColors, spacing } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';
import { categoryOf } from '@/features/recipes/match';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';

const VISIBLE = 3;

/**
 * What goes into a recipe, drawn together: its first few main ingredients. It never pretends to show
 * the finished dish. Decorative, because the name is always beside it.
 */
export function RecipePicture(props: {
  recipe: Recipe;
  stock: readonly StockItem[];
  height: number;
}) {
  const foods = props.recipe.ingredients.flatMap((item) => {
    const drawing = item.is_essential ? findDrawing(item.ingredient_name) : null;
    return drawing ? [{ drawing, category: categoryOf(item.ingredient_name, props.stock) }] : [];
  });
  const seasoning = (food: (typeof foods)[number]) =>
    food.category === 'condiments' || food.category === 'spices';
  const shown = [...foods.filter((food) => !seasoning(food)), ...foods.filter(seasoning)]
    .filter((food, index, all) => all.findIndex((one) => one.drawing === food.drawing) === index)
    .slice(0, VISIBLE);
  const main = shown[0];
  const size = props.height * 0.52;
  return (
    <View
      aria-hidden
      style={[
        styles.tile,
        {
          height: props.height,
          backgroundColor: main ? foodLooks[main.category].color.tile : foodColors.gray.tile,
        },
      ]}
    >
      {shown.length === 0 && (
        <Utensils size={size * 0.7} color={colors.inkSoft} strokeWidth={1.5} />
      )}
      {shown.map((food) => (
        <Image
          key={food.drawing}
          source={foodDrawings[food.drawing]}
          tintColor={foodLooks[food.category].color.line}
          contentFit="contain"
          style={{ width: size, height: size }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    overflow: 'hidden',
  },
});
