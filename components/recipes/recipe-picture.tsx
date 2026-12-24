import { Image } from 'expo-image';
import Utensils from 'lucide-react-native/icons/utensils';
import { StyleSheet, View } from 'react-native';

import { foodLooks } from '@/components/inventory/food-picture';
import { foodDrawings } from '@/constants/food-drawings';
import { colors, foodColors, radius, spacing } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';
import { categoryOf } from '@/features/recipes/match';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';

const VISIBLE = 3;
const THUMB = 48;

function pickFoods(recipe: Recipe, stock: readonly StockItem[]) {
  const foods = recipe.ingredients.flatMap((item) => {
    const drawing = item.is_essential ? findDrawing(item.ingredient_name) : null;
    return drawing ? [{ drawing, category: categoryOf(item.ingredient_name, stock) }] : [];
  });
  const seasoning = (food: (typeof foods)[number]) =>
    food.category === 'condiments' || food.category === 'spices';
  const shown = [...foods.filter((food) => !seasoning(food)), ...foods.filter(seasoning)]
    .filter((food, index, all) => all.findIndex((one) => one.drawing === food.drawing) === index)
    .slice(0, VISIBLE);
  return { main: shown[0], shown };
}

/**
 * What goes into a recipe, drawn together: its first few main ingredients. It never pretends to show
 * the finished dish. Decorative, because the name is always beside it.
 */
export function RecipePicture(props: {
  recipe: Recipe;
  stock: readonly StockItem[];
  height: number;
}) {
  const { main, shown } = pickFoods(props.recipe, props.stock);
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

/** The same at the size of a list row: only the main ingredient. */
export function RecipeThumb(props: { recipe: Recipe; stock: readonly StockItem[] }) {
  const { main } = pickFoods(props.recipe, props.stock);
  const size = THUMB * 0.6;
  return (
    <View
      aria-hidden
      style={[
        styles.tile,
        styles.thumb,
        { backgroundColor: main ? foodLooks[main.category].color.tile : foodColors.gray.tile },
      ]}
    >
      {main ? (
        <Image
          source={foodDrawings[main.drawing]}
          tintColor={foodLooks[main.category].color.line}
          contentFit="contain"
          style={{ width: size, height: size }}
        />
      ) : (
        <Utensils size={size * 0.8} color={colors.inkSoft} strokeWidth={1.5} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: { width: THUMB, height: THUMB, flexShrink: 0, borderRadius: radius.control },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    overflow: 'hidden',
  },
});
